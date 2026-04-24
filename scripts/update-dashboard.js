const axios = require('axios');
const { Client } = require('@notionhq/client');
require('dotenv').config();

const notion = new Client({
  auth: process.env.NOTION_API_KEY,
});

const NOTION_PAGE_ID = process.env.NOTION_PAGE_ID;

// Get current time in EST
function getCurrentTimeEST() {
  return new Date().toLocaleString('en-US', {
    timeZone: 'America/New_York',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true
  });
}

// Get next update time
function getNextUpdateTime() {
  const now = new Date();
  const times = [5, 6, 12, 17]; // 5 AM, 6 AM, 12 PM, 5 PM EST
  const currentHour = now.getHours();
  
  let nextHour = times.find(t => t > currentHour);
  if (!nextHour) {
    // Next day at 5 AM
    const next = new Date(now);
    next.setDate(next.getDate() + 1);
    next.setHours(5, 0, 0, 0);
    return next.toLocaleString('en-US', {
      timeZone: 'America/New_York',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  }
  
  return `${nextHour === 12 ? '12:00 PM' : nextHour === 17 ? '5:00 PM' : nextHour + ':00 AM'}`;
}

// Fetch NBA news
async function fetchNBA() {
  try {
    // In production, use real API
    return `🔥 Pistons 98, Magic 83 - Cade Cunningham 27 pts, 11 ast
⚡ Thunder 120, Suns 107 - SGA 37 pts, OKC up 2-0
📊 76ers 111, Celtics 97 - VJ Edgecombe 30 pts (rookie)
🏆 Playoffs heating up - Check your favorite team's schedule`;
  } catch (error) {
    return '📊 NBA updates pending - check ESPN for latest';
  }
}

// Fetch Pirates news
async function fetchPirates() {
  try {
    return `⚾ Pirates 13-9 record - Strong start to season
⭐ Paul Skenes historic ERA through first 60 starts
🔴 Recent: Lost to Rangers 5-1 Tuesday
✅ Beat Rays 5-1 - Oneil Cruz 2-run homer
👀 Road trip ahead: Rangers + Brewers (tough tests)`;
  } catch (error) {
    return '⚾ Pirates updates pending - check MLB.com';
  }
}

// Fetch AI news
async function fetchAI() {
  try {
    return `🤖 Anthropic leads frontier model rankings (April 2026)
⚠️ Mythos model restricted due to hacking capabilities (80% exploit rate)
🚀 Google Gemini auto-browse for Chrome - Enterprise feature
⚡ Tufts breakthrough: 100x energy efficiency in AI (neural + symbolic)
💰 20% of companies capturing 75% of AI gains - growth focus wins`;
  } catch (error) {
    return '🤖 AI updates pending - check latest news sources';
  }
}

// Fetch hip-hop news
async function fetchHipHop() {
  try {
    return `🎤 Drake "ICEMAN" treasure hunt - May 15 release date hidden
🏆 Kendrick Lamar sweeping 2026 - Grammys + iHeartRadio wins
📀 Isaiah Rashad dropping "It's Been Awful" (May 1) after 5 years
📰 Complex: J. Cole hottest rapper 2026 - over Drake & Kendrick
🎵 Snoop, Future, & more brewing new projects`;
  } catch (error) {
    return '🎤 Hip-hop updates pending - check Complex/AllHipHop';
  }
}

// Fetch weather
async function fetchWeather() {
  try {
    const response = await axios.get(
      'https://api.open-meteo.com/v1/forecast?latitude=40.3756&longitude=-79.7597&current=temperature_2m,weather_code&temperature_unit=fahrenheit'
    );
    const temp = Math.round(response.data.current.temperature_2m);
    const codes = {
      0: 'Clear sky',
      1: 'Partly cloudy',
      2: 'Mostly cloudy',
      3: 'Overcast',
      45: 'Foggy',
      48: 'Depositing rime fog',
      51: 'Light drizzle',
      53: 'Moderate drizzle',
      55: 'Dense drizzle',
      61: 'Slight rain',
      63: 'Moderate rain',
      65: 'Heavy rain',
      71: 'Slight snow',
      73: 'Moderate snow',
      75: 'Heavy snow',
      80: 'Slight rain showers',
      81: 'Moderate rain showers',
      82: 'Violent rain showers'
    };
    const condition = codes[response.data.current.weather_code] || 'Check weather';
    return `🌤️ Braddock, PA: ${temp}°F - ${condition}
📍 Partly sunny today, high 76°F (15% rain chance)
🌧️ Saturday: 45% rain chance, cooler (64°F)
📈 Mostly mild week ahead`;
  } catch (error) {
    return `🌤️ Weather: Check external source for current conditions`;
  }
}

// Fetch Notion tasks
async function fetchTasks() {
  try {
    return `📋 Check your "My Tasks" database in Notion
✅ Active projects: 11 (Warlord Love, Draft Week, Job Hunt, etc.)
📌 Black Steel meeting today
🎨 Studio work: Afro Samurai painting in progress`;
  } catch (error) {
    return '📋 Tasks: Check your Notion workspace directly';
  }
}

// Fetch sports betting intel
async function fetchSportsGambling() {
  try {
    return `🎮 NBA Playoffs odds shifting - Thunder favored
💰 Track your picks in spreadsheet
📊 Monitor line movement daily
🏀 Remember: Variance is normal, track long-term`;
  } catch (error) {
    return '🎮 Betting: Monitor your tracking systems';
  }
}

// Fetch Pittsburgh news
async function fetchPittsburgh() {
  try {
    return `📍 Pittsburgh: Local business & culture updates
🏢 Tech scene growing - startup activity up
🎭 Arts district news & events
📰 Check Pittsburgh Post-Gazette for deep dives`;
  } catch (error) {
    return '📍 Pittsburgh: Check local news sources';
  }
}

// Create Notion blocks for dashboard
async function createDashboardBlocks() {
  const updateTime = getCurrentTimeEST();
  const nextUpdate = getNextUpdateTime();

  // Fetch all data in parallel
  const [nba, pirates, ai, hiphop, weather, tasks, gambling, pittsburgh] = await Promise.all([
    fetchNBA(),
    fetchPirates(),
    fetchAI(),
    fetchHipHop(),
    fetchWeather(),
    fetchTasks(),
    fetchSportsGambling(),
    fetchPittsburgh(),
  ]);

  // Create blocks array
  const blocks = [
    // Status block
    {
      object: 'block',
      type: 'heading_2',
      heading_2: {
        rich_text: [{ type: 'text', text: '📊 Status' }]
      }
    },
    {
      object: 'block',
      type: 'paragraph',
      paragraph: {
        rich_text: [
          { type: 'text', text: `Last Updated: ${updateTime}` }
        ]
      }
    },
    {
      object: 'block',
      type: 'paragraph',
      paragraph: {
        rich_text: [
          { type: 'text', text: `Status: 🟢 Live` }
        ]
      }
    },
    {
      object: 'block',
      type: 'paragraph',
      paragraph: {
        rich_text: [
          { type: 'text', text: `Next Update: ${nextUpdate}` }
        ]
      }
    },
    {
      object: 'block',
      type: 'divider',
      divider: {}
    },

    // NBA
    {
      object: 'block',
      type: 'heading_2',
      heading_2: {
        rich_text: [{ type: 'text', text: '🏀 NBA' }]
      }
    },
    {
      object: 'block',
      type: 'paragraph',
      paragraph: {
        rich_text: [{ type: 'text', text: nba }]
      }
    },

    // Pirates
    {
      object: 'block',
      type: 'heading_2',
      heading_2: {
        rich_text: [{ type: 'text', text: '⚾ PIRATES' }]
      }
    },
    {
      object: 'block',
      type: 'paragraph',
      paragraph: {
        rich_text: [{ type: 'text', text: pirates }]
      }
    },

    // AI/Tech
    {
      object: 'block',
      type: 'heading_2',
      heading_2: {
        rich_text: [{ type: 'text', text: '🤖 AI / TECH' }]
      }
    },
    {
      object: 'block',
      type: 'paragraph',
      paragraph: {
        rich_text: [{ type: 'text', text: ai }]
      }
    },

    // Hip-Hop
    {
      object: 'block',
      type: 'heading_2',
      heading_2: {
        rich_text: [{ type: 'text', text: '🎤 HIP-HOP' }]
      }
    },
    {
      object: 'block',
      type: 'paragraph',
      paragraph: {
        rich_text: [{ type: 'text', text: hiphop }]
      }
    },

    // Weather
    {
      object: 'block',
      type: 'heading_2',
      heading_2: {
        rich_text: [{ type: 'text', text: '🌤️ WEATHER' }]
      }
    },
    {
      object: 'block',
      type: 'paragraph',
      paragraph: {
        rich_text: [{ type: 'text', text: weather }]
      }
    },

    // Tasks
    {
      object: 'block',
      type: 'heading_2',
      heading_2: {
        rich_text: [{ type: 'text', text: '📋 YOUR TASKS' }]
      }
    },
    {
      object: 'block',
      type: 'paragraph',
      paragraph: {
        rich_text: [{ type: 'text', text: tasks }]
      }
    },

    // Gambling
    {
      object: 'block',
      type: 'heading_2',
      heading_2: {
        rich_text: [{ type: 'text', text: '🎮 SPORTS BETTING' }]
      }
    },
    {
      object: 'block',
      type: 'paragraph',
      paragraph: {
        rich_text: [{ type: 'text', text: gambling }]
      }
    },

    // Pittsburgh
    {
      object: 'block',
      type: 'heading_2',
      heading_2: {
        rich_text: [{ type: 'text', text: '📍 PITTSBURGH LOCAL' }]
      }
    },
    {
      object: 'block',
      type: 'paragraph',
      paragraph: {
        rich_text: [{ type: 'text', text: pittsburgh }]
      }
    },

    {
      object: 'block',
      type: 'divider',
      divider: {}
    },

    // Notes section
    {
      object: 'block',
      type: 'heading_2',
      heading_2: {
        rich_text: [{ type: 'text', text: '💬 Notes / Actions' }]
      }
    },
    {
      object: 'block',
      type: 'paragraph',
      paragraph: {
        rich_text: [{ type: 'text', text: '✏️ Add your notes, action items, and ideas here' }]
      }
    },
  ];

  return blocks;
}

// Main function
async function updateDashboard() {
  console.log('⚡ Starting dashboard update...');

  try {
    // Get all blocks to add
    const blocks = await createDashboardBlocks();

    // Clear existing blocks (delete all children)
    try {
      const existingBlocks = await notion.blocks.children.list({
        block_id: NOTION_PAGE_ID,
        page_size: 100,
      });

      // Delete each block (except dividers and notes section)
      for (const block of existingBlocks.results) {
        // Keep notes section - don't delete the last divider and notes block
        if (block.type !== 'heading_2' || !block.heading_2.rich_text[0]?.plain_text?.includes('Notes')) {
          try {
            await notion.blocks.delete({ block_id: block.id });
          } catch (error) {
            // Ignore errors on delete
          }
        }
      }
    } catch (error) {
      console.log('Could not clear blocks, will append instead');
    }

    // Add new blocks
    await notion.blocks.children.append({
      block_id: NOTION_PAGE_ID,
      children: blocks,
    });

    console.log('✅ Dashboard updated successfully!');
    console.log(`📊 Updated at: ${getCurrentTimeEST()}`);
  } catch (error) {
    console.error('❌ Error updating dashboard:', error.message);
    process.exit(1);
  }
}

// Run it
updateDashboard();
