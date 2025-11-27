import { after, NextResponse } from "next/server";
import { createOpenRouter } from "@openrouter/ai-sdk-provider";
import VoltAgent, { Agent, setWaitUntil, stepCountIs } from "@voltagent/core";
import honoServer from "@voltagent/server-hono";
import { weatherTool } from "@/app/lib/tools/weatherTool";

export const openrouter = createOpenRouter({
  apiKey: process.env.OPENROUTER_API_KEY!,
});

const employeeFrontend = new Agent({
  name: "employee-frontend",
  instructions: `
    You are a frontend engineer. 
    You handle UI, CSS, React, Tailwind, components, layout tasks.
  `,
  model: openrouter.chat("x-ai/grok-4.1-fast:free"),
});

const employeeBackend = new Agent({
  name: "employee-backend",
  instructions: `
    You are a backend engineer.
    You handle Node.js, APIs, databases, server logic.
  `,
  model: openrouter.chat("meta-llama/llama-3.3-70b-instruct:free"), 
});

const generalagent = new Agent({
  name: "general-question",
  instructions: `
    You help with general questions. 
    Answer normally and directly.
  `,
  model: openrouter.chat("kwaipilot/kat-coder-pro:free"),
});

export const weatherAgent = new Agent({
  name: "weather-agent",
  instructions: `
    You are a weather assistant.
    Use the getWeather to fetch real-time weather for the user's city.
    Explain the weather clearly and simply.
  `,
  tools: [weatherTool],
  model: openrouter.chat("openai/gpt-oss-20b:free"),
});


export const managerAgent = new Agent({
  name: "manager-agent",
  instructions: `
    You are the manager AI.
    Route the user query to the correct sub-agent.

    Rules:
    - If frontend related → employee-frontend
    - If backend related → employee-backend
    - If general question → general-question
    - If weather / city / temperature / forecast → weather-agent

    When calling a sub-agent, pass only the cleaned task text.
  `,
  subAgents: [ employeeFrontend, employeeBackend, generalagent, weatherAgent,],
  model: openrouter.chat("x-ai/grok-4.1-fast:free"),
  stopWhen: stepCountIs(20)
});

new VoltAgent({
  agents: { managerAgent },
  server: honoServer(),
});


export async function POST(req: Request) {
  try {
    const { messages } = await req.json();
    const lastMessage = messages[messages.length - 1];

    const result = await managerAgent.streamText(lastMessage.parts[0].text,{
        stopWhen:stepCountIs(20)
    });

    return result.toUIMessageStreamResponse();
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}



// export async function POST(req: Request) {
//   try {
//     const { messages } = await req.json();
//     const lastMessage = messages[messages.length - 1];

//     const result = await agent.streamText([lastMessage]);

//     // Enable non-blocking OTel export for Vercel/serverless
//     setWaitUntil(after);

//     return result.toUIMessageStreamResponse();
//   } catch (error) {
//     return Response.json({ error: "Internal server error" }, { status: 500 });
//   }
// }