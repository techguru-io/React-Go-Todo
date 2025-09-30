package main

import (
	"context"
	"net/http"
	"time"

	"github.com/gin-gonic/gin"
	"go.mongodb.org/mongo-driver/bson"
	"go.mongodb.org/mongo-driver/bson/primitive"
	"go.mongodb.org/mongo-driver/mongo"
	"go.mongodb.org/mongo-driver/mongo/options"
)

func getDailyTasks(c *gin.Context) {
	userID, exists := c.Get("userID")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "User ID not found"})
		return
	}

	objectID, err := primitive.ObjectIDFromHex(userID.(string))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid user ID"})
		return
	}

	collection := client.Database("todoapp").Collection("dailyTasks")

	// Get query parameters
	sort := c.DefaultQuery("sort", "date")
	order := c.DefaultQuery("order", "desc")

	// Build filter
	filter := bson.M{"userId": objectID}

	// Build sort options
	sortOrder := -1
	if order == "asc" {
		sortOrder = 1
	}
	sortOptions := options.Find().SetSort(bson.D{{Key: sort, Value: sortOrder}})

	cursor, err := collection.Find(context.TODO(), filter, sortOptions)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch daily tasks"})
		return
	}
	defer cursor.Close(context.TODO())

	var dailyTasks []DailyTask
	if err = cursor.All(context.TODO(), &dailyTasks); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to decode daily tasks"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"dailyTasks": dailyTasks})
}

func createDailyTask(c *gin.Context) {
	userID, exists := c.Get("userID")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "User ID not found"})
		return
	}

	objectID, err := primitive.ObjectIDFromHex(userID.(string))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid user ID"})
		return
	}

	var req DailyTaskRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	// Parse date and convert to UTC
	date, err := time.Parse("2006-01-02", req.Date)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid date format. Use YYYY-MM-DD"})
		return
	}

	// Convert to UTC to store consistently
	date = date.UTC()

	dailyTask := DailyTask{
		Title:       req.Title,
		Description: req.Description,
		Target:      req.Target,
		Completed:   0,
		Date:        date,
		Notes:       req.Notes,
		UserID:      objectID,
		CreatedAt:   time.Now(),
		UpdatedAt:   time.Now(),
		// TemplateID is nil for manual daily tasks
	}

	collection := client.Database("todoapp").Collection("dailyTasks")
	result, err := collection.InsertOne(context.TODO(), dailyTask)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create daily task"})
		return
	}

	dailyTask.ID = result.InsertedID.(primitive.ObjectID)
	c.JSON(http.StatusCreated, gin.H{"dailyTask": dailyTask})
}

func getTodayDailyTasks(c *gin.Context) {
	userID, exists := c.Get("userID")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "User ID not found"})
		return
	}

	objectID, err := primitive.ObjectIDFromHex(userID.(string))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid user ID"})
		return
	}

	collection := client.Database("todoapp").Collection("dailyTasks")

	// Get today's date in UTC (start of day)
	today := time.Now().UTC().Truncate(24 * time.Hour)
	tomorrow := today.Add(24 * time.Hour)

	// First check if we have any tasks for today
	filter := bson.M{
		"userId": objectID,
		"date": bson.M{
			"$gte": today,
			"$lt":  tomorrow,
		},
	}

	cursor, err := collection.Find(context.TODO(), filter)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch today's daily tasks"})
		return
	}
	defer cursor.Close(context.TODO())

	var dailyTasks []DailyTask
	if err = cursor.All(context.TODO(), &dailyTasks); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to decode daily tasks"})
		return
	}

	// Only generate tasks from templates if we don't have any tasks for today
	// This prevents unnecessary regeneration on every page load
	if len(dailyTasks) == 0 {
		err = generateTodaysTasksFromTemplates(objectID)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to generate today's tasks"})
			return
		}

		// Fetch tasks again after generation
		cursor, err = collection.Find(context.TODO(), filter)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch today's daily tasks"})
			return
		}
		defer cursor.Close(context.TODO())

		if err = cursor.All(context.TODO(), &dailyTasks); err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to decode daily tasks"})
			return
		}
	}

	c.JSON(http.StatusOK, gin.H{"dailyTasks": dailyTasks})
}

func getDailyTasksByDate(c *gin.Context) {
	userID, exists := c.Get("userID")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "User ID not found"})
		return
	}

	objectID, err := primitive.ObjectIDFromHex(userID.(string))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid user ID"})
		return
	}

	dateStr := c.Param("date")
	date, err := time.Parse("2006-01-02", dateStr)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid date format. Use YYYY-MM-DD"})
		return
	}

	collection := client.Database("todoapp").Collection("dailyTasks")

	// Get tasks for the specific date in UTC
	startOfDay := date.UTC().Truncate(24 * time.Hour)
	endOfDay := startOfDay.Add(24 * time.Hour)

	filter := bson.M{
		"userId": objectID,
		"date": bson.M{
			"$gte": startOfDay,
			"$lt":  endOfDay,
		},
	}

	cursor, err := collection.Find(context.TODO(), filter)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch daily tasks for date"})
		return
	}
	defer cursor.Close(context.TODO())

	var dailyTasks []DailyTask
	if err = cursor.All(context.TODO(), &dailyTasks); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to decode daily tasks"})
		return
	}

	// Only generate tasks from templates if we don't have any tasks for this date
	// This prevents unnecessary regeneration on every page load
	if len(dailyTasks) == 0 {
		err = generateTasksForDateFromTemplates(objectID, startOfDay)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to generate tasks for date"})
			return
		}

		// Fetch tasks again after generation
		cursor, err = collection.Find(context.TODO(), filter)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch daily tasks for date"})
			return
		}
		defer cursor.Close(context.TODO())

		if err = cursor.All(context.TODO(), &dailyTasks); err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to decode daily tasks"})
			return
		}
	}

	c.JSON(http.StatusOK, gin.H{"dailyTasks": dailyTasks})
}

func getDailyTaskHistory(c *gin.Context) {
	userID, exists := c.Get("userID")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "User ID not found"})
		return
	}

	objectID, err := primitive.ObjectIDFromHex(userID.(string))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid user ID"})
		return
	}

	collection := client.Database("todoapp").Collection("dailyTasks")

	// Get query parameters
	limitStr := c.DefaultQuery("limit", "30")
	limit := 30
	if limitStr != "" {
		if parsedLimit, err := time.ParseDuration(limitStr + "d"); err == nil {
			limit = int(parsedLimit.Hours() / 24)
		}
	}

	// Get tasks from the last N days in UTC
	startDate := time.Now().UTC().AddDate(0, 0, -limit).Truncate(24 * time.Hour)

	filter := bson.M{
		"userId": objectID,
		"date": bson.M{
			"$gte": startDate,
		},
	}

	sortOptions := options.Find().SetSort(bson.D{{Key: "date", Value: -1}})

	cursor, err := collection.Find(context.TODO(), filter, sortOptions)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch daily task history"})
		return
	}
	defer cursor.Close(context.TODO())

	var dailyTasks []DailyTask
	if err = cursor.All(context.TODO(), &dailyTasks); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to decode daily task history"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"dailyTasks": dailyTasks})
}

func getDailyTask(c *gin.Context) {
	userID, exists := c.Get("userID")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "User ID not found"})
		return
	}

	userObjectID, err := primitive.ObjectIDFromHex(userID.(string))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid user ID"})
		return
	}

	taskID := c.Param("id")
	taskObjectID, err := primitive.ObjectIDFromHex(taskID)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid task ID"})
		return
	}

	collection := client.Database("todoapp").Collection("dailyTasks")
	var dailyTask DailyTask
	err = collection.FindOne(context.TODO(), bson.M{
		"_id":    taskObjectID,
		"userId": userObjectID,
	}).Decode(&dailyTask)

	if err != nil {
		if err == mongo.ErrNoDocuments {
			c.JSON(http.StatusNotFound, gin.H{"error": "Daily task not found"})
		} else {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Database error"})
		}
		return
	}

	c.JSON(http.StatusOK, gin.H{"dailyTask": dailyTask})
}

func updateDailyTask(c *gin.Context) {
	userID, exists := c.Get("userID")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "User ID not found"})
		return
	}

	userObjectID, err := primitive.ObjectIDFromHex(userID.(string))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid user ID"})
		return
	}

	taskID := c.Param("id")
	taskObjectID, err := primitive.ObjectIDFromHex(taskID)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid task ID"})
		return
	}

	var req DailyTaskUpdateRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	collection := client.Database("todoapp").Collection("dailyTasks")

	update := bson.M{
		"$set": bson.M{
			"completed": req.Completed,
			"notes":     req.Notes,
			"updatedAt": time.Now(),
		},
	}

	result, err := collection.UpdateOne(context.TODO(), bson.M{
		"_id":    taskObjectID,
		"userId": userObjectID,
	}, update)

	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update daily task"})
		return
	}

	if result.MatchedCount == 0 {
		c.JSON(http.StatusNotFound, gin.H{"error": "Daily task not found"})
		return
	}

	// Fetch updated task
	var dailyTask DailyTask
	err = collection.FindOne(context.TODO(), bson.M{"_id": taskObjectID}).Decode(&dailyTask)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch updated daily task"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"dailyTask": dailyTask})
}

func deleteDailyTask(c *gin.Context) {
	userID, exists := c.Get("userID")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "User ID not found"})
		return
	}

	userObjectID, err := primitive.ObjectIDFromHex(userID.(string))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid user ID"})
		return
	}

	taskID := c.Param("id")
	taskObjectID, err := primitive.ObjectIDFromHex(taskID)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid task ID"})
		return
	}

	collection := client.Database("todoapp").Collection("dailyTasks")
	result, err := collection.DeleteOne(context.TODO(), bson.M{
		"_id":    taskObjectID,
		"userId": userObjectID,
	})

	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to delete daily task"})
		return
	}

	if result.DeletedCount == 0 {
		c.JSON(http.StatusNotFound, gin.H{"error": "Daily task not found"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Daily task deleted successfully"})
}

func generateTodaysTasksFromTemplates(userID primitive.ObjectID) error {
	// Get all active templates for the user
	templateCollection := client.Database("todoapp").Collection("dailyTaskTemplates")
	cursor, err := templateCollection.Find(context.TODO(), bson.M{
		"userId":   userID,
		"isActive": true,
	})
	if err != nil {
		return err
	}
	defer cursor.Close(context.TODO())

	var templates []DailyTaskTemplate
	if err = cursor.All(context.TODO(), &templates); err != nil {
		return err
	}

	if len(templates) == 0 {
		return nil // No templates to process
	}

	// Generate tasks for today from each template
	tasksCollection := client.Database("todoapp").Collection("dailyTasks")
	today := time.Now().UTC().Truncate(24 * time.Hour)

	// Extract template IDs for bulk query
	templateIDs := make([]primitive.ObjectID, len(templates))
	for i, template := range templates {
		templateIDs[i] = template.ID
	}

	// Bulk check which tasks already exist for today
	existingTasksCursor, err := tasksCollection.Find(context.TODO(), bson.M{
		"templateId": bson.M{"$in": templateIDs},
		"userId":     userID,
		"date":       today,
	})
	if err != nil {
		return err
	}
	defer existingTasksCursor.Close(context.TODO())

	var existingTasks []DailyTask
	if err = existingTasksCursor.All(context.TODO(), &existingTasks); err != nil {
		return err
	}

	// Create a map of existing template IDs for quick lookup
	existingTemplateIDs := make(map[primitive.ObjectID]bool)
	for _, task := range existingTasks {
		if task.TemplateID != nil {
			existingTemplateIDs[*task.TemplateID] = true
		}
	}

	// Prepare tasks to insert (only for templates that don't have tasks today)
	var tasksToInsert []interface{}
	now := time.Now()
	for _, template := range templates {
		if !existingTemplateIDs[template.ID] {
			task := DailyTask{
				TemplateID:  &template.ID,
				Title:       template.Title,
				Description: template.Description,
				Target:      template.Target,
				Completed:   0,
				Date:        today,
				Notes:       template.Notes,
				UserID:      userID,
				CreatedAt:   now,
				UpdatedAt:   now,
			}
			tasksToInsert = append(tasksToInsert, task)
		}
	}

	// Bulk insert all missing tasks
	if len(tasksToInsert) > 0 {
		_, err = tasksCollection.InsertMany(context.TODO(), tasksToInsert)
		if err != nil {
			return err
		}
	}

	return nil
}

func generateTasksForDateFromTemplates(userID primitive.ObjectID, targetDate time.Time) error {
	// Get all active templates for the user
	templateCollection := client.Database("todoapp").Collection("dailyTaskTemplates")
	cursor, err := templateCollection.Find(context.TODO(), bson.M{
		"userId":   userID,
		"isActive": true,
	})
	if err != nil {
		return err
	}
	defer cursor.Close(context.TODO())

	var templates []DailyTaskTemplate
	if err = cursor.All(context.TODO(), &templates); err != nil {
		return err
	}

	if len(templates) == 0 {
		return nil // No templates to process
	}

	// Generate tasks for the target date from each template
	tasksCollection := client.Database("todoapp").Collection("dailyTasks")

	// Extract template IDs for bulk query
	templateIDs := make([]primitive.ObjectID, len(templates))
	for i, template := range templates {
		templateIDs[i] = template.ID
	}

	// Bulk check which tasks already exist for this date
	existingTasksCursor, err := tasksCollection.Find(context.TODO(), bson.M{
		"templateId": bson.M{"$in": templateIDs},
		"userId":     userID,
		"date":       targetDate,
	})
	if err != nil {
		return err
	}
	defer existingTasksCursor.Close(context.TODO())

	var existingTasks []DailyTask
	if err = existingTasksCursor.All(context.TODO(), &existingTasks); err != nil {
		return err
	}

	// Create a map of existing template IDs for quick lookup
	existingTemplateIDs := make(map[primitive.ObjectID]bool)
	for _, task := range existingTasks {
		if task.TemplateID != nil {
			existingTemplateIDs[*task.TemplateID] = true
		}
	}

	// Prepare tasks to insert (only for templates that don't have tasks for this date)
	var tasksToInsert []interface{}
	now := time.Now()
	for _, template := range templates {
		if !existingTemplateIDs[template.ID] {
			task := DailyTask{
				TemplateID:  &template.ID,
				Title:       template.Title,
				Description: template.Description,
				Target:      template.Target,
				Completed:   0,
				Date:        targetDate,
				Notes:       template.Notes,
				UserID:      userID,
				CreatedAt:   now,
				UpdatedAt:   now,
			}
			tasksToInsert = append(tasksToInsert, task)
		}
	}

	// Bulk insert all missing tasks
	if len(tasksToInsert) > 0 {
		_, err = tasksCollection.InsertMany(context.TODO(), tasksToInsert)
		if err != nil {
			return err
		}
	}

	return nil
}
