from typing import Literal, Optional, TypedDict

ResponseType = Literal['form_fill', 'qa', 'refusal', 'clarify', 'advice_redirect']

class AgentState(TypedDict):
    message: str
    language: Literal['en', 'zh']
    current_form_state: dict
    response_type: Optional[ResponseType]
    reply_text: Optional[str]
    form_delta: Optional[dict]