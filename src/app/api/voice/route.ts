import { NextResponse } from "next/server";
import { ElevenLabsVoiceProvider } from "@voltagent/voice";
import { Readable } from "stream";

const eleven = new ElevenLabsVoiceProvider({
  apiKey: process.env.ELEVENLABS_API_KEY!,
});

export async function POST(req: Request) {
  try {
    const arrayBuffer = await req.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const stream = Readable.from(buffer); // clean stream

    const text = await eleven.listen(stream);
    console.log("Speech → Text:", text);

    return NextResponse.json({
      success: true,
      transcription: text,
    }); // <-- THIS FIXES THE ERROR

  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Processing failed" },
      { status: 500 }
    );
  }
}
