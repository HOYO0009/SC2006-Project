# Contributing to HomeCast

Thank you for your interest in contributing to HomeCast! This document provides guidelines and instructions for contributing.

## Getting Started

1. Fork the repository
2. Clone your fork: `git clone https://github.com/your-username/HomeCast.git`
3. Create a feature branch: `git checkout -b feature/your-feature-name`
4. Make your changes
5. Commit with clear messages: `git commit -m "Add: description of changes"`
6. Push to your fork: `git push origin feature/your-feature-name`
7. Open a Pull Request

## Development Setup

### Prerequisites
- Node.js 18+
- MySQL 8.0+
- npm or pnpm

### Local Development
```bash
# Install backend dependencies
cd Code/backend && npm install

# Install frontend dependencies
cd Code/frontend && npm install

# Copy environment files
cp Code/backend/.env.example Code/backend/.env
cp Code/frontend/.env.example Code/frontend/.env

# Start development servers
cd Code/backend && npm run dev
cd Code/frontend && npm run dev
```

## Code Style Guidelines

### General
- Use meaningful variable and function names
- Write self-documenting code
- Keep functions focused and small

### Frontend (TypeScript/React)
- Use TypeScript for type safety
- Follow React hooks best practices
- Use functional components
- Leverage shadcn/ui components where possible

### Backend (Node.js/Express)
- Use async/await for asynchronous operations
- Always use parameterized queries to prevent SQL injection
- Include proper error handling with appropriate HTTP status codes
- Validate all user inputs

## Commit Message Format

Use clear, descriptive commit messages:

```
Add: new feature description
Fix: bug fix description
Update: enhancement to existing feature
Refactor: code restructuring
Docs: documentation changes
Test: test additions or changes
```

## Pull Request Process

1. Ensure your code follows the style guidelines
2. Update documentation if needed
3. Test your changes thoroughly
4. Provide a clear PR description explaining:
   - What changes were made
   - Why the changes were necessary
   - How to test the changes

## Reporting Issues

When reporting issues, please include:
- Clear description of the problem
- Steps to reproduce
- Expected vs actual behavior
- Environment details (OS, Node version, browser)

## Questions?

Feel free to open an issue for any questions about contributing.
