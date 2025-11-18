export default function extractIntentAndEntity(text) {
    const lower = text.toLowerCase();
  
    if (lower.includes('weather in')) {
      const city = lower.split('weather in')[1].trim();
      return { intent: 'getWeather', entity: city };
    }
  
    if (lower.startsWith('play')) {
      const song = lower.replace('play', '').trim();
      return { intent: 'playMusic', entity: song };
    }
  
    if (
      lower.includes('light') ||
      lower.includes('fan') ||
      lower.includes('ac') ||
      lower.includes('heater') ||
      lower.includes('tv') ||
      lower.includes('coffee') ||
      lower.includes('door')
    ) {
      return { intent: 'iotControl', entity: lower };
    }
  
    // ✅ NEW: Default to GPT for anything else
    return { intent: 'generalQuestion', entity: text };
  }
  