package main

import (
	"context"
	"fmt"
	"net/http"
	"time"

	"github.com/gin-gonic/gin"
	"go.mongodb.org/mongo-driver/bson"
	"go.mongodb.org/mongo-driver/bson/primitive"
	"go.mongodb.org/mongo-driver/mongo"
	"go.mongodb.org/mongo-driver/mongo/options"
)

func getDailyTaskTemplates(c *gin.Context) {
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

	collection := client.Database("todoapp").Collection("dailyTaskTemplates")

	// Get query parameters
	sort := c.DefaultQuery("sort", "createdAt")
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
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch daily task templates"})
		return
	}
	defer cursor.Close(context.TODO())

	var templates []DailyTaskTemplate
	if err = cursor.All(context.TODO(), &templates); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to decode daily task templates"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"templates": templates})
}

func createDailyTaskTemplate(c *gin.Context) {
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

	var req DailyTaskTemplateRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	template := DailyTaskTemplate{
		Title:       req.Title,
		Description: req.Description,
		Target:      req.Target,
		Notes:       req.Notes,
		IsActive:    true,
		UserID:      objectID,
		CreatedAt:   time.Now(),
		UpdatedAt:   time.Now(),
	}

	collection := client.Database("todoapp").Collection("dailyTaskTemplates")
	result, err := collection.InsertOne(context.TODO(), template)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create daily task template"})
		return
	}

	template.ID = result.InsertedID.(primitive.ObjectID)

	// Automatically generate today's task from this template
	tasksCollection := client.Database("todoapp").Collection("dailyTasks")
	today := time.Now().UTC().Truncate(24 * time.Hour)

	// Check if task already exists for today
	var existingTask DailyTask
	err = tasksCollection.FindOne(context.TODO(), bson.M{
		"templateId": template.ID,
		"userId":     objectID,
		"date":       today,
	}).Decode(&existingTask)

	if err == mongo.ErrNoDocuments {
		// Task doesn't exist, create it
		task := DailyTask{
			TemplateID:  &template.ID,
			Title:       template.Title,
			Description: template.Description,
			Target:      template.Target,
			Completed:   0,
			Date:        today,
			Notes:       template.Notes,
			UserID:      objectID,
			CreatedAt:   time.Now(),
			UpdatedAt:   time.Now(),
		}
		_, err = tasksCollection.InsertOne(context.TODO(), task)
		if err != nil {
			// Log error but don't fail the template creation
			fmt.Printf("Warning: Failed to generate today's task for template %s: %v\n", template.ID.Hex(), err)
		}
	}

	c.JSON(http.StatusCreated, gin.H{"template": template})
}

func getDailyTaskTemplate(c *gin.Context) {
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

	templateID := c.Param("id")
	templateObjectID, err := primitive.ObjectIDFromHex(templateID)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid template ID"})
		return
	}

	collection := client.Database("todoapp").Collection("dailyTaskTemplates")
	var template DailyTaskTemplate
	err = collection.FindOne(context.TODO(), bson.M{
		"_id":    templateObjectID,
		"userId": userObjectID,
	}).Decode(&template)

	if err != nil {
		if err == mongo.ErrNoDocuments {
			c.JSON(http.StatusNotFound, gin.H{"error": "Daily task template not found"})
		} else {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Database error"})
		}
		return
	}

	c.JSON(http.StatusOK, gin.H{"template": template})
}

func updateDailyTaskTemplate(c *gin.Context) {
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

	templateID := c.Param("id")
	templateObjectID, err := primitive.ObjectIDFromHex(templateID)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid template ID"})
		return
	}

	var req DailyTaskTemplateRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	collection := client.Database("todoapp").Collection("dailyTaskTemplates")

	update := bson.M{
		"$set": bson.M{
			"title":       req.Title,
			"description": req.Description,
			"target":      req.Target,
			"notes":       req.Notes,
			"updatedAt":   time.Now(),
		},
	}

	result, err := collection.UpdateOne(context.TODO(), bson.M{
		"_id":    templateObjectID,
		"userId": userObjectID,
	}, update)

	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update daily task template"})
		return
	}

	if result.MatchedCount == 0 {
		c.JSON(http.StatusNotFound, gin.H{"error": "Daily task template not found"})
		return
	}

	// Fetch updated template
	var template DailyTaskTemplate
	err = collection.FindOne(context.TODO(), bson.M{"_id": templateObjectID}).Decode(&template)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch updated daily task template"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"template": template})
}

func deleteDailyTaskTemplate(c *gin.Context) {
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

	templateID := c.Param("id")
	templateObjectID, err := primitive.ObjectIDFromHex(templateID)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid template ID"})
		return
	}

	collection := client.Database("todoapp").Collection("dailyTaskTemplates")
	result, err := collection.DeleteOne(context.TODO(), bson.M{
		"_id":    templateObjectID,
		"userId": userObjectID,
	})

	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to delete daily task template"})
		return
	}

	if result.DeletedCount == 0 {
		c.JSON(http.StatusNotFound, gin.H{"error": "Daily task template not found"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Daily task template deleted successfully"})
}

func generateDailyTasksFromTemplate(c *gin.Context) {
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

	templateID := c.Param("id")
	templateObjectID, err := primitive.ObjectIDFromHex(templateID)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid template ID"})
		return
	}

	// Get the template
	templateCollection := client.Database("todoapp").Collection("dailyTaskTemplates")
	var template DailyTaskTemplate
	err = templateCollection.FindOne(context.TODO(), bson.M{
		"_id":    templateObjectID,
		"userId": userObjectID,
	}).Decode(&template)

	if err != nil {
		if err == mongo.ErrNoDocuments {
			c.JSON(http.StatusNotFound, gin.H{"error": "Daily task template not found"})
		} else {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Database error"})
		}
		return
	}

	// Generate tasks for the next 30 days
	tasksCollection := client.Database("todoapp").Collection("dailyTasks")
	var tasksToInsert []interface{}

	now := time.Now().UTC()
	for i := 0; i < 30; i++ {
		date := now.AddDate(0, 0, i).Truncate(24 * time.Hour)

		// Check if task already exists for this date
		var existingTask DailyTask
		err = tasksCollection.FindOne(context.TODO(), bson.M{
			"templateId": templateObjectID,
			"userId":     userObjectID,
			"date":       date,
		}).Decode(&existingTask)

		if err == mongo.ErrNoDocuments {
			// Task doesn't exist, create it
			task := DailyTask{
				TemplateID:  &templateObjectID,
				Title:       template.Title,
				Description: template.Description,
				Target:      template.Target,
				Completed:   0,
				Date:        date,
				Notes:       template.Notes,
				UserID:      userObjectID,
				CreatedAt:   time.Now(),
				UpdatedAt:   time.Now(),
			}
			tasksToInsert = append(tasksToInsert, task)
		}
	}

	if len(tasksToInsert) > 0 {
		_, err = tasksCollection.InsertMany(context.TODO(), tasksToInsert)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to generate daily tasks"})
			return
		}
	}

	c.JSON(http.StatusOK, gin.H{
		"message": "Daily tasks generated successfully",
		"count":   len(tasksToInsert),
	})
}
