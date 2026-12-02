# Weather Intelligence Dashboard

## Project Overview
Weather Intelligence Dashboard is a responsive weather application built using React, TypeScript, Vite, Tailwind CSS and Recharts.

It provides current weather information, seven-day forecasts, weather charts and useful weather recommendations.

## Features
- Search cities worldwide.
- Current weather conditions.
- Seven-day weather forecast.
- Temperature trend chart.
- Precipitation probability chart.
- Weather-based recommendations.
- Celsius and Fahrenheit conversion.
- Loading and error handling.
- Responsive desktop and mobile design.

## API Integration
This application uses public Open-Meteo APIs.

**Geocoding API:**
https://geocoding-api.open-meteo.com/v1/search

**Weather Forecast API:**
https://api.open-meteo.com/v1/forecast

The application retrieves city coordinates and uses them to fetch weather information.

## Technology Stack
- React
- TypeScript
- Vite
- Tailwind CSS
- Recharts
- Lucide Icons

## Run Locally
Install dependencies:

`npm install`

Start development server:

`npm run dev`

Build the application:

`npm run build`

TypeScript check:

`npx tsc --noEmit`

## Deployment
The application is prepared for GitHub integration and Cloudflare Pages deployment.

Typical Vite configuration:
- Build command: `npm run build`
- Output directory: `dist`

## Testing
Tested scenarios:
- Chennai city search.
- London city search.
- Invalid city error handling.
- Current weather and seven-day forecast.
- Temperature and precipitation charts.

## Security
- Uses public Open-Meteo APIs.
- No private API keys or secrets.
- No Gemini API integration.
- No private or personal data.

## Demo Data
Any sample information shown in Demo Mode is clearly labelled as DEMO DATA and is not represented as live weather information.
