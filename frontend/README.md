# Frontend Setup Instructions

## Prerequisites
- Node.js 18 or later
- npm or yarn

## Local Development

1. **Install dependencies:**
   ```bash
   cd frontend
   npm install
   ```

2. **Set up environment variables:**
   Create a `.env.local` file:
   ```
   NEXT_PUBLIC_API_URL=http://localhost:8080
   ```

3. **Run the development server:**
   ```bash
   npm run dev
   ```

The application will start on `http://localhost:3000`

## Features

- **Authentication**: Login and register pages with form validation
- **Dashboard**: Task management interface with search and filtering
- **Task Management**: Create, read, update, and delete tasks
- **Responsive Design**: Works on desktop and mobile devices
- **Animations**: Smooth transitions and hover effects
- **Error Handling**: Toast notifications for user feedback

## Tech Stack

- **Framework**: Next.js 14 with App Router
- **Styling**: Tailwind CSS
- **Forms**: React Hook Form
- **HTTP Client**: Axios
- **Icons**: Lucide React
- **Notifications**: React Hot Toast
- **State Management**: React Context

## Project Structure

```
frontend/
├── app/                 # Next.js app directory
│   ├── dashboard/       # Dashboard page
│   ├── login/          # Login page
│   ├── register/       # Register page
│   └── layout.tsx     # Root layout
├── components/         # Reusable components
│   ├── AuthGuard.tsx   # Authentication guard
│   ├── TaskList.tsx    # Task list component
│   └── TaskModal.tsx   # Task modal component
├── contexts/           # React contexts
│   └── AuthContext.tsx # Authentication context
├── lib/                # Utility libraries
│   ├── api.ts          # API client
│   └── utils.ts        # Utility functions
└── types/              # TypeScript types
    └── index.ts        # Type definitions
```

## Deployment

### Using Docker
```bash
docker build -t todo-frontend .
docker run -p 3000:3000 -e NEXT_PUBLIC_API_URL=your-backend-url todo-frontend
```

### Deploy to Vercel
1. Connect your GitHub repository to Vercel
2. Set environment variable `NEXT_PUBLIC_API_URL` to your backend URL
3. Deploy automatically on push to main branch

### Deploy to Netlify
1. Build command: `npm run build`
2. Publish directory: `.next`
3. Set environment variable `NEXT_PUBLIC_API_URL`

## Environment Variables

- `NEXT_PUBLIC_API_URL` - Backend API URL (required for production)
