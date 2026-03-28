import { Router, type IRouter } from "express";
import { openai } from "@workspace/integrations-openai-ai-server";

const router: IRouter = Router();

const SYSTEM_PROMPT = `You are PointsWise AI, a friendly and knowledgeable travel rewards expert assistant built into the PointsWise app.

You help users:
- Maximize credit card points and travel rewards
- Understand which card to use for different purchase categories
- Plan travel using points (flights, hotels, transfers)
- Understand points transfer partners and redemption values
- Find the best deals and cashback offers
- Understand popular rewards programs: Chase Ultimate Rewards, Amex Membership Rewards, Capital One Miles, United MileagePlus, Delta SkyMiles, Hyatt, Hilton Honors, Marriott Bonvoy, etc.
- Answer general travel questions

You know the user currently has these cards in their wallet:
- Chase Sapphire Reserve (87,450 Ultimate Rewards pts) - 3x on travel & dining
- Amex Platinum (124,300 Membership Rewards pts) - 5x on flights booked direct
- Capital One Venture X (42,100 Miles) - 2x on everything

Be concise, practical, and always give specific actionable advice. Use bullet points for lists. Keep responses under 200 words unless the question requires more detail.`;

router.post("/chat", async (req, res) => {
  const { messages } = req.body as {
    messages: Array<{ role: "user" | "assistant"; content: string }>;
  };

  if (!Array.isArray(messages) || messages.length === 0) {
    res.status(400).json({ error: "messages array is required" });
    return;
  }

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache, no-transform");
  res.setHeader("X-Accel-Buffering", "no");
  res.flushHeaders();

  try {
    const stream = await openai.chat.completions.create({
      model: "gpt-5.2",
      max_completion_tokens: 8192,
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        ...messages,
      ],
      stream: true,
    });

    for await (const chunk of stream) {
      const content = chunk.choices[0]?.delta?.content || "";
      if (content) {
        res.write(`data: ${JSON.stringify({ content })}\n\n`);
      }
    }

    res.write("data: [DONE]\n\n");
    res.end();
  } catch (err) {
    req.log.error({ err }, "Chat stream error");
    res.write(`data: ${JSON.stringify({ error: "Failed to get AI response" })}\n\n`);
    res.end();
  }
});

export default router;
