#!/bin/bash
echo "Adding 100 test tasks to MongoDB database..."
cd backend

echo "Installing required dependencies..."
go mod tidy
go get go.mongodb.org/mongo-driver/mongo
go get go.mongodb.org/mongo-driver/bson
go get go.mongodb.org/mongo-driver/mongo/options
go get github.com/joho/godotenv

echo "Running test data script..."
go run add_test_data.go
echo "Done! Check your dashboard to see the test tasks."
