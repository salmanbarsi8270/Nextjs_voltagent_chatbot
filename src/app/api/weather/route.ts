import { NextResponse } from "next/server";
import { weatherAgent } from "../chat/route";
import { stepCountIs } from "ai";
import VoltAgent from "@voltagent/core";

export async function POST(req: Request) {
  try {
    const { input } = await req.json();

    const result = await weatherAgent.streamText(input,{
        stopWhen:stepCountIs(20)
    });

    return result.toUIMessageStreamResponse();
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

new VoltAgent({
  agents: { weatherAgent }
});