export async function POST(request: Request) {
    const body = await request.json();

    const backendRes = await fetch(`${process.env.BACKEND_URL}/api/amortization-schedule`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(body)
    })

    const data = await backendRes.json();
    return Response.json(data, {status: backendRes.status});
}
