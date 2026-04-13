import { NextResponse } from "next/server";

const API_KEY = process.env.YOUTUBE_API_KEY;
const PLACEHOLDER_KEY = "YOUR_YOUTUBE_API_KEY_HERE";

const FALLBACK_VIDEOS = [
  {
    id: "fallback-1",
    title: "React Hooks Complete Guide",
    description: "Sample mini-course showing how to use React hooks.",
    author: "CampusBuddy",
    views: 1247,
    duration: "12:45",
    tags: ["Web Development", "React", "JavaScript"],
    topic: "Web Development",
    thumbnail: "",
    videoId: "",
  },
  {
    id: "fallback-2",
    title: "Intro to SQL Queries",
    description: "Sample tutorial on basic SQL queries and database concepts.",
    author: "CampusBuddy",
    views: 892,
    duration: "10:20",
    tags: ["Databases", "SQL", "Backend"],
    topic: "Web Development",
    thumbnail: "",
    videoId: "",
  },
  {
    id: "fallback-3",
    title: "Machine Learning Basics",
    description: "Sample overview of machine learning concepts for beginners.",
    author: "CampusBuddy",
    views: 1567,
    duration: "14:30",
    tags: ["AI/ML", "Python", "Data Science"],
    topic: "AI/ML",
    thumbnail: "",
    videoId: "",
  },
];

export async function GET(request: Request) {
  if (!API_KEY || API_KEY === PLACEHOLDER_KEY) {
    return NextResponse.json(FALLBACK_VIDEOS, { status: 200 });
  }

  const url = new URL(request.url);
  const query = url.searchParams.get("q") || "college mini course tutorial";
  const searchUrl = `https://www.googleapis.com/youtube/v3/search?part=snippet&maxResults=12&type=video&q=${encodeURIComponent(
    query
  )}&key=${API_KEY}`;

  try {
    const searchResponse = await fetch(searchUrl);
    if (!searchResponse.ok) {
      const errorBody = await searchResponse.text();
      console.error("YouTube search error:", searchResponse.status, errorBody);
      return NextResponse.json(FALLBACK_VIDEOS, { status: 200 });
    }

    const searchData = await searchResponse.json();
    const videoIds = (searchData.items ?? [])
      .filter((item: any) => item.id?.videoId)
      .map((item: any) => item.id.videoId);

    if (videoIds.length === 0) {
      return NextResponse.json(FALLBACK_VIDEOS, { status: 200 });
    }

    const videosUrl = `https://www.googleapis.com/youtube/v3/videos?part=snippet,contentDetails,statistics&id=${encodeURIComponent(
      videoIds.join(",")
    )}&key=${API_KEY}`;

    const videosResponse = await fetch(videosUrl);
    if (!videosResponse.ok) {
      const errorBody = await videosResponse.text();
      console.error("YouTube videos error:", videosResponse.status, errorBody);
      return NextResponse.json(FALLBACK_VIDEOS, { status: 200 });
    }

    const videosData = await videosResponse.json();
    const videos = (videosData.items ?? []).map((item: any) => ({
      id: item.id,
      title: item.snippet.title,
      description: item.snippet.description,
      author: item.snippet.channelTitle,
      views: Number(item.statistics?.viewCount ?? 0),
      duration: formatYoutubeDuration(item.contentDetails?.duration ?? "PT0S"),
      tags: ["YouTube"],
      topic: "YouTube",
      thumbnail: item.snippet.thumbnails?.medium?.url ?? "",
      videoId: item.id,
    }));

    return NextResponse.json(videos);
  } catch (error) {
    console.error("YouTube API fetch error:", error);
    return NextResponse.json(FALLBACK_VIDEOS, { status: 200 });
  }
}

function formatYoutubeDuration(duration: string) {
  const match = duration.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!match) return "N/A";

  const [, hours = "0", minutes = "0", seconds = "0"] = match;
  const h = Number(hours);
  const m = Number(minutes);
  const s = Number(seconds);
  const parts = [];
  if (h > 0) parts.push(h.toString());
  parts.push(h > 0 ? String(m).padStart(2, "0") : String(m));
  parts.push(String(s).padStart(2, "0"));
  return parts.join(":");
}
