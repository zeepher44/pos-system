import arcjet, { detectBot, fixedWindow, shield, tokenBucket } from "@arcjet/node";
import dotenv from "dotenv";
import { configs } from "./configs.ts";
dotenv.config();


const aj = arcjet({
  key: configs.arcjet_key || "",
  characteristics: ["ip.src"],
  rules: [
    shield({ mode: "LIVE" }),
    detectBot({
      mode: "LIVE", // Blocks requests. Use "DRY_RUN" to log only
      allow: [
        "CATEGORY:SEARCH_ENGINE", // Google, Bing, etc
        "CATEGORY:TOOL", // Curl, Postman, etc
      ],
    }),
    fixedWindow({ mode: "LIVE", window: "60s", max: 10 }), // စမ်းသပ်ဖို့အတွက် ၁ မိနစ်ကို ၁၀ ကြိမ်ပဲ ပေးမယ်
    tokenBucket({
      mode: "LIVE",
      refillRate: 5, // Refill 5 tokens per interval
      interval: 10, // Refill every 10 seconds
      capacity: 10, // Bucket capacity of 10 tokens
    }),
  ],
});

export default aj;
