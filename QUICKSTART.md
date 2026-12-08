# Quick Start Guide

Get the Virtual Event Management System running in 3 minutes!

## Prerequisites
- Node.js (v14+)
- npm

## Setup (2 minutes)

```bash
# 1. Install dependencies
npm install

# 2. Start the server
npm start
```

The server will start at `http://localhost:3000`

## Test the API (1 minute)

### 1. Register an Organizer
```bash
curl -X POST http://localhost:3000/api/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "organizer@test.com",
    "password": "password123",
    "name": "Test Organizer",
    "role": "organizer"
  }'
```

**Copy the `token` from the response!**

### 2. Create an Event
```bash
# Replace YOUR_TOKEN with the token from step 1
curl -X POST http://localhost:3000/api/events \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "My First Event",
    "description": "Testing the event system",
    "date": "2024-12-25",
    "time": "14:00",
    "duration": 60,
    "maxParticipants": 50
  }'
```

### 3. View All Events
```bash
curl http://localhost:3000/api/events
```

### 4. Register as Attendee
```bash
curl -X POST http://localhost:3000/api/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "attendee@test.com",
    "password": "password123",
    "name": "Test Attendee",
    "role": "attendee"
  }'
```

**Copy this token too!**

### 5. Register for the Event
```bash
# Replace YOUR_ATTENDEE_TOKEN and use event ID 1
curl -X POST http://localhost:3000/api/events/1/register \
  -H "Authorization: Bearer YOUR_ATTENDEE_TOKEN"
```

**You'll see a simulated email in the server console!**

## Run Tests

```bash
npm test
```

You should see **43 tests passing** with **77%+ coverage**.

## Next Steps

- Check out the full [README.md](./README.md) for complete API documentation
- Try different endpoints
- Explore the code structure in `src/`
- Configure email (optional) in `.env` file

## Troubleshooting

**Port 3000 already in use?**
```bash
# Change PORT in .env file
echo "PORT=3001" >> .env
npm start
```

**Tests failing?**
```bash
# Clean install
rm -rf node_modules package-lock.json
npm install
npm test
```

## Need Help?

See the main [README.md](./README.md) for detailed documentation.

---

**Happy coding! 🚀**
