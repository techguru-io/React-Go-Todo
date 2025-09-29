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

			// User routes
			users := protected.Group("/users")
			{
				users.GET("/profile", getProfile)
			}
		}
	}
}
