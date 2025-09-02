# Supabase Tasks App

A modern task management application built with Next.js 15.5 and Supabase, featuring real-time updates and authentication.

## Features

- User authentication with Supabase Auth
- Real-time task management
- Responsive design with Tailwind CSS
- TypeScript support
- Server-side rendering with Next.js App Router

## Tech Stack

- **Frontend**: Next.js 15.5, React 19.1
- **Backend**: Supabase
- **Authentication**: Supabase Auth
- **Styling**: Tailwind CSS
- **Language**: TypeScript

## Getting Started

1. Clone the repository
2. Install dependencies:
```bash
npm install
```

3. Set up your environment variables:
Create a `.env.local` file with your Supabase credentials:
```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

4. Run the development server:
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Project Structure

```
├── components/         # React components
│   ├── AddTask.tsx    # Task creation component
│   ├── Auth.tsx       # Authentication component
│   └── TaskList.tsx   # Task list display
├── contexts/          # React contexts
│   └── AuthContext.tsx # Authentication context
├── lib/              # Utility functions
│   └── supabaseClient.ts # Supabase client configuration
└── src/app           # Next.js app router pages
```

## Development

The application uses Next.js with the App Router and Turbopack for enhanced development experience. TypeScript is used throughout the project for type safety.
