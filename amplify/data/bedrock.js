export function request(ctx) {
  const { ingredients = [] } = ctx.args;

  const prompt = `Suggest a detailed recipe using these ingredients: ${ingredients.join(", ")}. Include ingredients, preparation steps, cooking time, and serving suggestions.`;

  return {
    resourcePath: "/model/global.anthropic.claude-sonnet-4-6/invoke",
    method: "POST",
    params: {
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        anthropic_version: "bedrock-2023-05-31",
        max_tokens: 1200,
        messages: [
          {
            role: "user",
            content: [
              {
                type: "text",
                text: prompt,
              },
            ],
          },
        ],
      }),
    },
  };
}

export function response(ctx) {
  if (ctx.error) {
    return {
      body: "",
      error: ctx.error.message || JSON.stringify(ctx.error),
    };
  }

  try {
    const parsedBody =
      typeof ctx.result.body === "string"
        ? JSON.parse(ctx.result.body)
        : ctx.result.body;

    const recipe = parsedBody?.content?.find(
      (item) => item.type === "text"
    )?.text;

    if (!recipe) {
      return {
        body: "",
        error: `Unexpected Bedrock response: ${JSON.stringify(parsedBody)}`,
      };
    }

    return {
      body: recipe,
      error: null,
    };
  } catch (error) {
    return {
      body: "",
      error: `Bedrock response parsing failed: ${String(error)}`,
    };
  }
}