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
      error: ctx.error.message,
    };
  }

  const statusCode = ctx.result.statusCode;
  const parsedBody = JSON.parse(ctx.result.body);

  if (statusCode < 200 || statusCode >= 300) {
    return {
      body: "",
      error: JSON.stringify(parsedBody),
    };
  }

  const recipe = parsedBody.content[0].text;

  return {
    body: recipe,
    error: null,
  };
}