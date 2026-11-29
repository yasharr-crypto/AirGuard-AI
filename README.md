# Air Guard AI

**Air Guard AI — Smart Urban Air Quality & Health Assistant**

A responsive web app for PromptWars Challenge 6. It helps families and communities understand local air quality and choose practical lower-exposure, lower-emission routines.

## Features
- Live current air-quality readings from Open-Meteo (US AQI, PM2.5, PM10, NO2 and ozone).
- Search by city or use browser location.
- Responsive dashboard with pollutant indicators and an adaptive AQI advisory.
- Personalized action cards for outdoor routines, indoor air and lower-emission travel.
- Built-in question assistant with context-aware guidance and suggested prompts.
- No API key required for the live air data.

## Run locally
1. Download and extract the project.
2. Open the `air-guard-ai` folder in VS Code.
3. Start a local server (recommended): install the VS Code **Live Server** extension, right-click `index.html`, then choose **Open with Live Server**.
4. Search for a city or allow location access.

You can also run `python -m http.server 8000` in this folder and open `http://localhost:8000`.

## Data and limitations
- Air-quality data is provided by the Open-Meteo Air Quality API. Network access is required.
- The dashboard uses the US AQI field supplied by the API. It is not a substitute for the official AQI reporting system in every country.
- The in-browser assistant currently uses transparent rule-based responses; it is not a hosted large-language model. For a competition submission, connect a server-side GenAI provider and keep its secret API key on the server, never in browser JavaScript.
- Air quality can vary by street and time. Treat readings as estimates and follow local public-health advisories.

## Suggested GitHub repository
**Repository:** `air-guard-ai`  
**Description:** `Air Guard AI — a smart urban air quality assistant with live AQI, personalized clean-air guidance, and community-focused sustainability insights.`

## Suggested submission pitch
Air Guard AI turns air-quality data into practical daily decisions. Instead of showing a number alone, it translates local pollution readings into understandable guidance for outdoor routines, indoor air improvements and lower-emission travel—helping families make informed choices during severe winter smog.
