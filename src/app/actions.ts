"use server";

import { agent } from "@/app/api/chat/route";

export async function calculate(currentState: any, formData: FormData) {
  const expression = String(formData.get("expression"));
  
  const result = await agent.generateText(`Calculate ${expression}. Only return the numeric result.`);

  return result.text;
}
