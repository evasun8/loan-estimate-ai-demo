import { EstimateRequest, EstimateResponse, ChatRequest, ChatResponse, AmortizationScheduleRequest, AmortizationScheduleResponse } from "./types";

export async function postJson<TResponse>(url: string, body: unknown): Promise<TResponse> {
    const res = await fetch(url, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(body)
    });
        if(!res.ok) {
            throw new Error(`Request to ${url} failed with status ${res.status}`);
        }
        return res.json()
    }

    export function postEstimate(payload: EstimateRequest): Promise<EstimateResponse> {
        return postJson<EstimateResponse>(`/api/estimate`, payload);
    }

    export function postChat(payload: ChatRequest): Promise<ChatResponse> {
        return postJson<ChatResponse>(`/api/chat`, payload);
    }

    export function postAmortizationSchedule(payload: AmortizationScheduleRequest): Promise<AmortizationScheduleResponse> {
        return postJson<AmortizationScheduleResponse>(`/api/amortization-schedule`, payload);
    }