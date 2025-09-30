package main

import (
	"net/http"

	"github.com/gin-gonic/gin"
)

func initializeRoutes(r *gin.Engine) {
	// Health check
	r.GET("/health", func(c *gin.Context) {
		c.JSON(http.StatusOK, gin.H{"status": "ok"})
	})

	// API routes
	api := r.Group("/api")
	{
		// Auth routes
		auth := api.Group("/auth")
		{
			auth.POST("/register", register)
			auth.POST("/login", login)
		}

		// Protected routes
		protected := api.Group("/")
		protected.Use(authMiddleware())
		{
			// Task routes
			tasks := protected.Group("/tasks")
			{
				tasks.GET("", getTasks)
				tasks.POST("", createTask)
				tasks.GET("/:id", getTask)
				tasks.PUT("/:id", updateTask)
				tasks.DELETE("/:id", deleteTask)
			}

			// Daily Task Template routes
			templates := protected.Group("/daily-task-templates")
			{
				templates.GET("", getDailyTaskTemplates)
				templates.POST("", createDailyTaskTemplate)
				templates.GET("/:id", getDailyTaskTemplate)
				templates.PUT("/:id", updateDailyTaskTemplate)
				templates.DELETE("/:id", deleteDailyTaskTemplate)
				templates.POST("/:id/generate", generateDailyTasksFromTemplate)
			}

			// Daily Task routes
			dailyTasks := protected.Group("/daily-tasks")
			{
				dailyTasks.GET("", getDailyTasks)
				dailyTasks.POST("", createDailyTask)
				dailyTasks.GET("/today", getTodayDailyTasks)
				dailyTasks.GET("/date/:date", getDailyTasksByDate)
				dailyTasks.GET("/history", getDailyTaskHistory)
				dailyTasks.GET("/:id", getDailyTask)
				dailyTasks.PUT("/:id", updateDailyTask)
				dailyTasks.DELETE("/:id", deleteDailyTask)
			}

			// User routes
			users := protected.Group("/users")
			{
				users.GET("/profile", getProfile)
			}
		}
	}
}
