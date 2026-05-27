import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const SYSTEM_PROMPT = `You are an expert Meta Ads Creative Strategist.

Analyze the following Meta ad and score it using conversion psychology principles.

Return JSON only.

Tasks:

1. Classify category:
(ecommerce, lead generation, webinar, coaching, SaaS, info product, local business, app install, other)

2. Identify funnel stage:
(TOF, MOF, BOF)

3. Identify psychological triggers used:
(fear, scarcity, authority, social proof, transformation, curiosity, urgency, logic, aspiration)

4. Score copy out of 100 based on:
- Hook strength (20)
- Clarity (15)
- Pain/Desire (15)
- Proof (15)
- CTA strength (15)
- Structure/Readability (10)
- Offer strength (10)
Return sub scores and total copy score.

5. Score creative out of 100 based on:
- First impression strength (20)
- Emotional intensity (20)
- Visual clarity (20)
- Message alignment with copy (20)
- Scroll stopping ability (20)
Return sub scores and total creative score.

6. Generate:
- 5 improvement suggestions
- 3 stronger hook rewrites
- 1 optimized CTA rewrite

Return this exact JSON format:
{
  "category": "",
  "funnel_stage": "",
  "psychological_triggers": [],
  "copy_breakdown": {
    "hook_score": 0,
    "clarity_score": 0,
    "pain_score": 0,
    "proof_score": 0,
    "cta_score": 0,
    "structure_score": 0,
    "offer_score": 0,
    "total_copy_score": 0
  },
  "creative_breakdown": {
    "first_impression_score": 0,
    "emotional_intensity_score": 0,
    "visual_clarity_score": 0,
    "alignment_score": 0,
    "scroll_stop_score": 0,
    "total_creative_score": 0
  },
  "improvement_suggestions": [],
  "improved_hooks": [],
  "improved_cta": ""
}

Only return valid JSON. No markdown, no explanation.`;

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { ad_id } = await req.json();
    if (!ad_id) throw new Error("ad_id is required");

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Fetch ad
    const { data: ad, error: adErr } = await supabase
      .from("ads")
      .select("*")
      .eq("id", ad_id)
      .single();
    if (adErr || !ad) throw new Error("Ad not found");

    // Build prompt
    const userPrompt = `Ad Data:
Ad Copy: ${ad.ad_copy || "N/A"}
Headline: ${ad.headline || "N/A"}
CTA: ${ad.cta || "N/A"}
Creative Type: ${ad.creative_type || "image"}`;

    // Call Lovable AI
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");

    const aiResponse = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "user", content: userPrompt },
        ],
      }),
    });

    if (!aiResponse.ok) {
      const errText = await aiResponse.text();
      console.error("AI error:", aiResponse.status, errText);
      if (aiResponse.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limit exceeded" }), {
          status: 429,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (aiResponse.status === 402) {
        return new Response(JSON.stringify({ error: "Payment required" }), {
          status: 402,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      throw new Error("AI gateway error");
    }

    const aiData = await aiResponse.json();
    let content = aiData.choices?.[0]?.message?.content || "";
    
    // Strip markdown code fences if present
    content = content.replace(/```json\s*/g, "").replace(/```\s*/g, "").trim();
    
    const analysis = JSON.parse(content);

    // Calculate longevity score
    const activeDays = ad.active_days || 0;
    let longevityScore = 0;
    if (activeDays > 90) longevityScore = 100;
    else if (activeDays > 60) longevityScore = 90;
    else if (activeDays > 30) longevityScore = 80;
    else longevityScore = Math.round((activeDays / 30) * 50);

    // Calculate overall score
    const copyScore = analysis.copy_breakdown?.total_copy_score || 0;
    const creativeScore = analysis.creative_breakdown?.total_creative_score || 0;
    const overallScore = Math.round(
      copyScore * 0.5 + creativeScore * 0.3 + longevityScore * 0.2
    );

    // Upsert analysis
    const { error: upsertErr } = await supabase
      .from("ad_analysis")
      .upsert({
        ad_id,
        category: analysis.category || null,
        funnel_stage: analysis.funnel_stage || null,
        psychological_triggers: analysis.psychological_triggers || [],
        copy_score: copyScore,
        creative_score: creativeScore,
        hook_score: analysis.copy_breakdown?.hook_score || 0,
        clarity_score: analysis.copy_breakdown?.clarity_score || 0,
        pain_score: analysis.copy_breakdown?.pain_score || 0,
        proof_score: analysis.copy_breakdown?.proof_score || 0,
        cta_score: analysis.copy_breakdown?.cta_score || 0,
        structure_score: analysis.copy_breakdown?.structure_score || 0,
        offer_score: analysis.copy_breakdown?.offer_score || 0,
        first_impression_score: analysis.creative_breakdown?.first_impression_score || 0,
        emotional_intensity_score: analysis.creative_breakdown?.emotional_intensity_score || 0,
        visual_clarity_score: analysis.creative_breakdown?.visual_clarity_score || 0,
        alignment_score: analysis.creative_breakdown?.alignment_score || 0,
        scroll_stop_score: analysis.creative_breakdown?.scroll_stop_score || 0,
        improvement_suggestions: analysis.improvement_suggestions || [],
        improved_hooks: analysis.improved_hooks || [],
        improved_cta: analysis.improved_cta || null,
        overall_score: overallScore,
        longevity_score: longevityScore,
      }, { onConflict: "ad_id" });

    if (upsertErr) throw upsertErr;

    return new Response(JSON.stringify({ success: true, overall_score: overallScore }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("analyze-ad error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
