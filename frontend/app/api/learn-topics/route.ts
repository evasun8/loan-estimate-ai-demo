export async function GET(request: Request) {
    const { searchParams } = new URL(request.url);
    const language = searchParams.get("language") ?? "zh";

    const backendRes = await fetch(
        `${process.env.BACKEND_URL}/api/learn-topics?language=${encodeURIComponent(language)}`,
        { cache: "no-store" }
    );

    const data = await backendRes.json();
    return Response.json(data, { status: backendRes.status });
}
