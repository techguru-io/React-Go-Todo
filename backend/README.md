# Backend Setup Instructions

## Prerequisites
- Go 1.21 or later
- MongoDB (local or cloud)

## Local Development

1. **Install dependencies:**
   ```bash
   cd backend
   go mod tidy
   ```

2. **Set up environment variables:**
   ```bash
   cp env.example .env
   # Edit .env with your MongoDB URI and JWT secret
   ```

3. **Run the server:**
   ```bash
   go run main.go
   ```

The server will start on `http://localhost:8080`

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user

### Tasks (Protected)
- `GET /api/tasks` - Get all tasks
- `POST /api/tasks` - Create new task
- `GET /api/tasks/:id` - Get specific task
- `PUT /api/tasks/:id` - Update task
- `DELETE /api/tasks/:id` - Delete task

### User (Protected)
- `GET /api/users/profile` - Get user profile

## Environment Variables

- `PORT` - Server port (default: 8080)
- `MONGODB_URI` - MongoDB connection string
- `JWT_SECRET` - Secret key for JWT tokens

## Deployment

### Using Docker
```bash
docker build -t todo-backend .
docker run -p 8080:8080 -e MONGODB_URI=your-mongodb-uri todo-backend
```

### Using Docker Compose
```bash
docker-compose up backend mongodb
```

### Deploy to Render
1. Connect your GitHub repository
2. Set build command: `cd backend && go build -o main .`
3. Set start command: `cd backend && ./main`
4. Add environment variables in Render dashboard
