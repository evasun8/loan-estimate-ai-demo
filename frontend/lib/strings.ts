import type { Language } from "./types";

export interface Strings {
    appTitle: string;
    appTagline: string;
    learnHeading: string;
    learnBackLink: string;
    learnLoading: string;
    learnAskChatbotCta: string;
    faqHeading: string;
    faqLoading: string;
    faqSeeAllLink: string;
    navLearnLink: string;
    navFaqLink: string;
    calculatorHeading: string;
    resetFormButton: string;
    contactCallButton: string;
    contactBookConsultationButton: string;
    contactEmailButton: string;
    contactFormHeading: string;
    contactFormNameLabel: string;
    contactFormEmailLabel: string;
    contactFormPhoneLabel: string;
    contactFormMessageLabel: string;
    contactFormSubmit: string;
    contactFormSending: string;
    contactFormSuccess: string;
    contactFormError: string;

    // FE-3: Calculator form
    formHomePrice: string;
    formDownPaymentPct: string;
    formLoanTerm: string;
    formLoanTerm15: string;
    formLoanTerm20: string;
    formLoanTerm30: string;
    formRateType: string;
    formRateTypeFixed: string;
    formRateTypeArmComingSoon: string;
    formRateTypeArm: string;
    formRateTypeQuestion: string;
    formRateTypeQuestionAriaLabel: string;
    formConventionalOnlyNote: string;
    formArmInitialPeriod: string;
    formArmInitialPeriod5: string;
    formArmInitialPeriod7: string;
    formArmInitialPeriod10: string;
    formArmPeriodicCap: string;
    formArmLifetimeCap: string;
    formNoteRate: string;
    formPropertyTax: string;
    formPropertyTaxHelp: string;
    formHomeInsurance: string;
    formHoa: string;
    formPmi: string;
    formPmiHelp: string;
    formPmiQuestion: string;
    formPmiQuestionAriaLabel: string;
    formPmiNotApplicable: string;
    formPmiCancellationThreshold: string;
    formPmiCancellationThreshold78: string;
    formPmiCancellationThreshold80: string;
    formPmiCancellationThresholdHelp: string;

    // FE-5: Results display
    resultsHeading: string;
    resultsMonthlyPI: string;
    resultsMonthlyTax: string;
    resultsMonthlyInsurance: string;
    resultsMonthlyHoa: string;
    resultsMonthlyPmi: string;
    resultsMonthlyPiti: string;
    resultsLoanAmount: string;
    resultsPmiApplicableNote: string;
    resultsPmiNotApplicableNote: string;
    resultsCalculating: string;
    resultsEmptyState: string;
    resultsEstimateDisclaimer: string;
    resultsInitialPayment: string;
    resultsWorstCasePayment: string;
    resultsArmWorstCaseNote: string;

    // FE-6/FE-7: Chat panel
    chatHeading: string;
    chatInputPlaceholder: string;
    chatSendButton: string;
    chatEmptyState: string;
    chatSuggestions: { label: string; question: string }[];
    chatMisconceptionsLabel: string;
    chatMisconceptions: { label: string; question: string }[];
    chatBackLabel: string;
    chatFormUpdatedIndicator: string;
    chatSending: string;
    chatErrorGeneric: string;
    chatRetryAriaLabel: string;
    chatAdviceRedirectCta: string;
    chatContactCtaAfterEstimate: string;

    // FE-7b: Disclaimer
    disclaimerText: string;

    // FE-8-contact: Loan officer contact block
    contactHeading: string;
    contactTitle: string;
    contactNmlsLabel: string;
    contactCompanyNmlsLabel: string;
    contactWebsiteLabel: string;
    contactBio: string;
    contactPhoneLabel: string;
    contactEmailLabel: string;
    contactWeChatLabel: string;
    contactWeChatQrAlt: string;
    contactAvailability: string;
    contactBadgeCompetitiveRates: string;
    contactBadgeChineseService: string;
    contactBadgeLowerClosingCosts: string;
    contactBadgeComplexCases: string;
    contactRealtorHeading: string;
    contactRealtorBody: string;
    contactRealtorCta: string;

    // Contact banner + floating button
    contactBannerCta: string;
    floatingContactAriaLabel: string;

    // Language toggle
    languageToggleLabel: string;

    // FE-13: Amortization schedule
    amortizationHeading: string;
    amortizationEmptyState: string;
    amortizationInterestCol: string;
    amortizationPrincipalCol: string;
    amortizationBalanceCol: string;
    amortizationPeriodCol: string;
    amortizationExpandButton: string;
    amortizationCollapseButton: string;
    amortizationLoading: string;
    amortizationError: string;
    amortizationPreviewNote: string;
    amortizationArmCaveat: string;
    amortizationPmiCol: string;
    amortizationPmiEndNote: string;

    // FE-20: Prepayment / recast
    prepaymentHeading: string;
    prepaymentArmDisabledNote: string;
    prepaymentExtraMonthly: string;
    prepaymentExtraMonthlyHelp: string;
    prepaymentOneTime: string;
    prepaymentOneTimeHelp: string;
    prepaymentOneTimePeriod: string;
    prepaymentOneTimePeriodHelp: string;
    prepaymentOneTimeMissingPeriodWarning: string;
    prepaymentRecast: string;
    prepaymentRecastNo: string;
    prepaymentRecastYes: string;
    prepaymentRecastHelp: string;
    prepaymentBenefitEarlyPayoff: string;
    prepaymentBenefitRecast: string;
}

export const strings: Record<Language, Strings> = {
    en: {
        appTitle: "Loan Estimate Assistant",
        appTagline: "Get a quick, bilingual loan estimate — fill the form or just ask.",
        learnHeading: "Mortgage Knowledge Base",
        learnBackLink: "← Back to all topics",
        learnLoading: "Loading…",
        learnAskChatbotCta: "Have a question? Ask our chatbot →",
        faqHeading: "Frequently Asked Questions",
        faqLoading: "Loading…",
        faqSeeAllLink: "See all FAQs →",
        navLearnLink: "Knowledge Base",
        navFaqLink: "FAQ",
        calculatorHeading: "Loan Calculator",
        resetFormButton: "Reset",
        contactCallButton: "Call",
        contactBookConsultationButton: "📅 Book a Free 15-Min Consultation",
        contactEmailButton: "Email",
        contactFormHeading: "Or Send a Message",
        contactFormNameLabel: "Name",
        contactFormEmailLabel: "Your Email",
        contactFormPhoneLabel: "Phone (optional)",
        contactFormMessageLabel: "Message",
        contactFormSubmit: "Send Message",
        contactFormSending: "Sending…",
        contactFormSuccess: "Message sent! I'll get back to you soon.",
        contactFormError: "Something went wrong sending your message. Please try again or contact by phone.",

        formHomePrice: "Home Price",
        formDownPaymentPct: "Down Payment (%)",
        formLoanTerm: "Loan Term",
        formLoanTerm15: "15 years",
        formLoanTerm20: "20 years",
        formLoanTerm30: "30 years",
        formRateType: "Rate Type",
        formRateTypeFixed: "Fixed",
        formRateTypeArmComingSoon: "ARM (coming soon)",
        formRateTypeArm: "ARM (Adjustable Rate)",
        formRateTypeQuestion: "What loan types are available?",
        formRateTypeQuestionAriaLabel: "Ask the chatbot what loan types are available",
        formConventionalOnlyNote: "This calculator estimates conventional loans only. For FHA, VA, or other loan programs, please contact the loan officer directly for accurate figures.",
        formArmInitialPeriod: "Initial Fixed Period",
        formArmInitialPeriod5: "5 years",
        formArmInitialPeriod7: "7 years",
        formArmInitialPeriod10: "10 years",
        formArmPeriodicCap: "Periodic Rate Cap (%)",
        formArmLifetimeCap: "Lifetime Rate Cap (%)",
        formNoteRate: "Note Rate (%)",
        formPropertyTax: "Property Tax (annual)",
        formPropertyTaxHelp: "Estimated annual property tax amount.",
        formHomeInsurance: "Home Insurance (annual)",
        formHoa: "HOA (monthly)",
        formPmi: "PMI (flat rate)",
        formPmiHelp: "Applies when down payment is under 20%. Your actual rate depends on your credit score and lender — this is a typical estimate.",
        formPmiQuestion: "What is PMI?",
        formPmiQuestionAriaLabel: "Ask the chatbot what PMI is",
        formPmiNotApplicable: "Not applicable (20%+ down payment)",
        formPmiCancellationThreshold: "PMI Cancellation Threshold",
        formPmiCancellationThreshold78: "78% LTV (default)",
        formPmiCancellationThreshold80: "80% LTV",
        formPmiCancellationThresholdHelp: "PMI automatically drops off once your loan balance reaches this percentage of the original home value.",

        resultsHeading: "Your Estimate",
        resultsMonthlyPI: "Monthly Principal & Interest",
        resultsMonthlyTax: "Monthly Property Tax",
        resultsMonthlyInsurance: "Monthly Home Insurance",
        resultsMonthlyHoa: "Monthly HOA",
        resultsMonthlyPmi: "Monthly PMI",
        resultsMonthlyPiti: "Total Monthly Payment (PITI)",
        resultsLoanAmount: "Loan Amount",
        resultsPmiApplicableNote: "PMI is included because your down payment is under 20%.",
        resultsPmiNotApplicableNote: "No PMI required — down payment is 20% or more.",
        resultsCalculating: "Calculating…",
        resultsEmptyState: "Fill in the form or chat with the assistant to see your estimate.",
        resultsEstimateDisclaimer: "This is an estimate only, not a formal Loan Estimate or quote.",
        resultsInitialPayment: "Initial Payment (Years 1-{n})",
        resultsWorstCasePayment: "Worst-Case Payment After Adjustment",
        resultsArmWorstCaseNote: "This worst-case figure is a standard ARM disclosure showing what your payment could become if rates rise to the maximum allowed by the periodic and lifetime caps — it is not a prediction of what will actually happen.",

        chatHeading: "Ask the Assistant",
        chatInputPlaceholder: "Describe your loan scenario or ask a question…",
        chatSendButton: "Send",
        chatEmptyState: "Try: \"$600k home, 20% down, 30-year fixed, 6.5% rate\"",
        chatSuggestions: [
            { label: "💳 How does credit affect my rate?", question: "How does my credit score affect my mortgage rate?" },
            { label: "💰 What are closing costs?", question: "What are closing costs?" },
            { label: "📄 What documents do I need?", question: "What documents do I need to apply for a mortgage?" },
            { label: "💼 Self-employed? How to qualify", question: "I'm self-employed, how can I qualify for a mortgage?" },
            { label: "🏘️ Investment property loans", question: "Can I qualify for an investment property loan based on rental income alone? What is a DSCR loan?" },
        ],
        chatMisconceptionsLabel: "💡 Common misconceptions",
        chatMisconceptions: [
            { label: "Wiring gift funds for a down payment", question: "My family is wiring me money from overseas for my down payment, what do I need to know?" },
            { label: "No U.S. credit history", question: "Is it possible to get a mortgage with no U.S. credit history yet?" },
            { label: "Do tax deductions affect my loan?", question: "Do tax deductions affect mortgage eligibility for self-employed borrowers?" },
        ],
        chatBackLabel: "← Back",
        chatFormUpdatedIndicator: "Form updated",
        chatSending: "Sending…",
        chatErrorGeneric: "Something went wrong sending your message. Please try again.",
        chatRetryAriaLabel: "Retry sending message",
        chatAdviceRedirectCta: "Contact the loan officer directly",
        chatContactCtaAfterEstimate: "Want to lock in this rate or ask about next steps?",

        disclaimerText: "This assistant provides general information only — not financial or legal advice. For guidance specific to your situation, please contact the loan officer directly using the details below.",

        contactHeading: "Your Loan Officer",
        contactTitle: "Mortgage Loan Officer",
        contactNmlsLabel: "#NMLS",
        contactCompanyNmlsLabel: "Company #NMLS",
        contactWebsiteLabel: "Website",
        contactBio: "Helping borrowers understand their options and find the right loan for their situation.",
        contactPhoneLabel: "Phone",
        contactEmailLabel: "Email",
        contactWeChatLabel: "WeChat",
        contactWeChatQrAlt: "WeChat QR code (placeholder)",
        contactBadgeCompetitiveRates: "🏆 Competitive Rates",
        contactBadgeChineseService: "🗣️ Bilingual Service (Chinese/English)",
        contactBadgeLowerClosingCosts: "💰 Lower Closing Costs",
        contactBadgeComplexCases: "🧩 Jumbo / Self-Employed / Investment Property",
        contactAvailability: "Usually responds within 24 hours",
        contactRealtorHeading: "Working with a Realtor?",
        contactRealtorBody: "Partner with me to give your clients an instant, bilingual loan estimate tool.",
        contactRealtorCta: "Let's Partner",

        contactBannerCta: "Contact Me Now",
        floatingContactAriaLabel: "Contact the loan officer",

        languageToggleLabel: "Language",

        amortizationHeading: "Amortization Schedule",
        amortizationEmptyState: "Fill in the form or chat with the assistant to see your amortization schedule.",
        amortizationInterestCol: "Interest",
        amortizationPrincipalCol: "Principal",
        amortizationBalanceCol: "Remaining Balance",
        amortizationPeriodCol: "Month",
        amortizationExpandButton: "Show full schedule",
        amortizationCollapseButton: "Show first 5 years",
        amortizationLoading: "Loading schedule…",
        amortizationError: "Couldn't load the schedule. Please try again.",
        amortizationPreviewNote: "Showing the first 5 years (60 months). Expand to see the full schedule.",
        amortizationArmCaveat: "This schedule assumes your initial ARM rate holds constant for the entire term — it does not model the payment change that will occur once the rate adjusts after the initial fixed period.",
        amortizationPmiCol: "PMI",
        amortizationPmiEndNote: "PMI is projected to end around month {period} (~year {year}), based on your selected cancellation threshold.",

        prepaymentHeading: "Prepayment / Recast",
        prepaymentArmDisabledNote: "Prepayment and recast options are only available for fixed-rate loans.",
        prepaymentExtraMonthly: "Extra Monthly Principal ($/mo)",
        prepaymentExtraMonthlyHelp: "An extra amount applied to principal every month.",
        prepaymentOneTime: "One-Time Lump Sum ($)",
        prepaymentOneTimeHelp: "A one-time extra principal payment.",
        prepaymentOneTimePeriod: "Lump Sum Month",
        prepaymentOneTimePeriodHelp: "Which month the one-time lump sum is applied.",
        prepaymentOneTimeMissingPeriodWarning: "Enter a month above, or your lump sum won't be applied.",
        prepaymentRecast: "Recast (Recompute Remaining Payment)?",
        prepaymentRecastNo: "No",
        prepaymentRecastYes: "Yes",
        prepaymentRecastHelp: "\"No\" keeps your payment the same and pays off the loan early. \"Yes\" recalculates a lower payment after a lump sum, keeping the original payoff date.",
        prepaymentBenefitEarlyPayoff: "You'll pay off {months} months early and save {amount} in interest.",
        prepaymentBenefitRecast: "Your payment drops to {amount}/mo, with the same payoff date.",
    },
    zh: {
        appTitle: "贷款估算助手",
        appTagline: "快速获取双语贷款估算 — 填写表单或直接提问。",
        learnHeading: "房贷知识库",
        learnBackLink: "← 返回全部主题",
        learnLoading: "加载中…",
        learnAskChatbotCta: "有问题？向咨询助手提问 →",
        faqHeading: "常见问题",
        faqLoading: "加载中…",
        faqSeeAllLink: "查看全部常见问题 →",
        navLearnLink: "知识库",
        navFaqLink: "常见问题",
        calculatorHeading: "贷款计算器",
        resetFormButton: "重置",
        contactCallButton: "拨打电话",
        contactBookConsultationButton: "📅 预约15分钟免费咨询",
        contactEmailButton: "发送邮件",
        contactFormHeading: "或直接留言",
        contactFormNameLabel: "姓名",
        contactFormEmailLabel: "您的邮箱",
        contactFormPhoneLabel: "电话（选填）",
        contactFormMessageLabel: "留言内容",
        contactFormSubmit: "发送",
        contactFormSending: "发送中…",
        contactFormSuccess: "留言已发送！我会尽快与您联系。",
        contactFormError: "发送失败，请重试，或直接电话联系。",

        formHomePrice: "房屋价格",
        formDownPaymentPct: "首付比例 (%)",
        formLoanTerm: "贷款期限",
        formLoanTerm15: "15 年",
        formLoanTerm20: "20 年",
        formLoanTerm30: "30 年",
        formRateType: "利率类型",
        formRateTypeFixed: "固定利率",
        formRateTypeArmComingSoon: "浮动利率（即将推出）",
        formRateTypeArm: "浮动利率（ARM）",
        formRateTypeQuestion: "有哪些贷款种类可以选择？",
        formRateTypeQuestionAriaLabel: "向助手询问有哪些贷款种类可以选择",
        formConventionalOnlyNote: "本计算器仅适用于常规贷款（conventional loan）的估算。如需FHA、VA等其他贷款项目的具体数据，请直接联系贷款专员。",
        formArmInitialPeriod: "初始固定期限",
        formArmInitialPeriod5: "5 年",
        formArmInitialPeriod7: "7 年",
        formArmInitialPeriod10: "10 年",
        formArmPeriodicCap: "每次调整利率上限（%）",
        formArmLifetimeCap: "终身利率上限（%）",
        formNoteRate: "名义年利率（%）（Note Rate）",
        formPropertyTax: "房产税（年）",
        formPropertyTaxHelp: "预估年度房产税金额。",
        formHomeInsurance: "房屋保险（年）",
        formHoa: "业主协会费（HOA，月）",
        formPmi: "PMI（固定费率）",
        formPmiHelp: "首付低于 20% 时适用。实际费率取决于您的信用评分和贷款机构 — 此处为典型估算值。",
        formPmiQuestion: "什么是PMI？",
        formPmiQuestionAriaLabel: "向助手询问什么是PMI",
        formPmiNotApplicable: "不适用（首付 20% 或以上）",
        formPmiCancellationThreshold: "PMI 取消门槛",
        formPmiCancellationThreshold78: "贷款价值比 78%（默认）",
        formPmiCancellationThreshold80: "贷款价值比 80%",
        formPmiCancellationThresholdHelp: "当您的贷款余额降至原房屋价值的此比例时，PMI 将自动取消。",

        resultsHeading: "您的估算结果",
        resultsMonthlyPI: "每月本金与利息",
        resultsMonthlyTax: "每月房产税",
        resultsMonthlyInsurance: "每月房屋保险",
        resultsMonthlyHoa: "每月业主协会费（HOA）",
        resultsMonthlyPmi: "每月 PMI",
        resultsMonthlyPiti: "每月还款总额 (PITI)",
        resultsLoanAmount: "贷款金额",
        resultsPmiApplicableNote: "由于首付低于 20%，估算中包含 PMI。",
        resultsPmiNotApplicableNote: "首付已达 20% 或以上，无需 PMI。",
        resultsCalculating: "计算中…",
        resultsEmptyState: "请填写表单或与助手对话以查看您的估算结果。",
        resultsEstimateDisclaimer: "此结果仅为估算，并非正式贷款估算书或报价。",
        resultsInitialPayment: "初始还款（第 1 至 {n} 年）",
        resultsWorstCasePayment: "利率调整后的最坏情况还款额",
        resultsArmWorstCaseNote: "此最坏情况数值是浮动利率贷款的标准披露信息，显示如果利率上升至每次调整上限和终身上限所允许的最大值时，您的还款额可能变为多少 — 这并非对实际情况的预测。",

        chatHeading: "咨询助手",
        chatInputPlaceholder: "描述您的贷款情况或提出问题…",
        chatSendButton: "发送",
        chatEmptyState: "试试输入：“60万美元房屋，首付20%，30年固定利率，利率6.5%”",
        chatSuggestions: [
            { label: "💳 信用分数如何影响利率？", question: "信用分数会如何影响我的贷款利率？" },
            { label: "💰 交割费用包括什么？", question: "交割费用（closing costs）包括哪些？" },
            { label: "📄 申请需要哪些材料？", question: "申请贷款需要准备哪些材料？" },
            { label: "💼 自雇人士怎么贷款？", question: "我是自雇人士，没有W-2，怎么申请房贷？" },
            { label: "🏘️ 投资房贷款怎么办？", question: "投资房贷款可以只靠租金收入获批吗？DSCR贷款是什么？" },
        ],
        chatMisconceptionsLabel: "💡 常见误区",
        chatMisconceptions: [
            { label: "海外亲属汇款付首付", question: "家人从国内汇钱给我付首付，需要注意什么？" },
            { label: "没有美国信用记录", question: "没有美国信用记录，是否还能申请房贷？" },
            { label: "报税抵扣会影响贷款吗？", question: "自雇人士报税抵扣较多，是否会影响贷款申请资格？" },
        ],
        chatBackLabel: "← 返回",
        chatFormUpdatedIndicator: "表单已更新",
        chatSending: "发送中…",
        chatErrorGeneric: "发送消息时出错，请重试。",
        chatRetryAriaLabel: "重新发送消息",
        chatAdviceRedirectCta: "直接联系贷款专员",
        chatContactCtaAfterEstimate: "想锁定此利率或咨询下一步？",

        disclaimerText: "本助手仅提供一般性信息，不构成财务或法律建议。如需针对您个人情况的指导，请通过下方信息直接联系贷款专员。",

        contactHeading: "您的贷款专员",
        contactTitle: "房贷专员",
        contactNmlsLabel: "#NMLS",
        contactCompanyNmlsLabel: "公司#NMLS",
        contactWebsiteLabel: "官网",
        contactBio: "帮助借款人了解各类贷款选择，找到最适合自身情况的方案。",
        contactPhoneLabel: "电话",
        contactEmailLabel: "邮箱",
        contactWeChatLabel: "微信",
        contactWeChatQrAlt: "微信二维码（占位图）",
        contactBadgeCompetitiveRates: "🏆 竞争力利率",
        contactBadgeChineseService: "🗣️ 中英文双语服务",
        contactBadgeLowerClosingCosts: "💰 降低过户成本",
        contactBadgeComplexCases: "🧩 Jumbo/自雇/投资房",
        contactAvailability: "通常在 24 小时内回复",
        contactRealtorHeading: "您是房地产经纪人吗？",
        contactRealtorBody: "与我合作，为您的客户提供即时双语贷款估算工具。",
        contactRealtorCta: "合作咨询",

        contactBannerCta: "立即咨询",
        floatingContactAriaLabel: "联系贷款专员",

        languageToggleLabel: "语言",

        amortizationHeading: "还款计划表",
        amortizationEmptyState: "请填写表单或与助手对话以查看还款计划表。",
        amortizationInterestCol: "利息",
        amortizationPrincipalCol: "本金",
        amortizationBalanceCol: "剩余贷款余额",
        amortizationPeriodCol: "月份",
        amortizationExpandButton: "显示完整计划表",
        amortizationCollapseButton: "显示前 5 年",
        amortizationLoading: "正在加载计划表…",
        amortizationError: "无法加载计划表，请重试。",
        amortizationPreviewNote: "显示前 5 年（60 个月）。展开可查看完整计划表。",
        amortizationArmCaveat: "此计划表假设您的初始浮动利率在整个贷款期限内保持不变 — 并未模拟初始固定期结束后利率调整所带来的还款变化。",
        amortizationPmiCol: "PMI",
        amortizationPmiEndNote: "根据您选择的取消门槛，PMI 预计将在第 {period} 个月（约第 {year} 年）左右结束。",

        prepaymentHeading: "提前还款 / 重算月供",
        prepaymentArmDisabledNote: "提前还款和重算功能仅适用于固定利率贷款。",
        prepaymentExtraMonthly: "每月多还本金（$/月）",
        prepaymentExtraMonthlyHelp: "每月额外偿还的本金金额。",
        prepaymentOneTime: "一次性还本（$）",
        prepaymentOneTimeHelp: "一次性额外偿还的本金金额。",
        prepaymentOneTimePeriod: "一次性还本所在期数",
        prepaymentOneTimePeriodHelp: "一次性还本应用于第几个月。",
        prepaymentOneTimeMissingPeriodWarning: "请在上方填写期数，否则一次性还本将不会生效。",
        prepaymentRecast: "是否 Recast（重算剩余期月供）？",
        prepaymentRecastNo: "否",
        prepaymentRecastYes: "是",
        prepaymentRecastHelp: "选择「否」：月供保持不变，提前还清贷款。选择「是」：一次性还本后重新计算，降低月供，但还款期限不变。",
        prepaymentBenefitEarlyPayoff: "您将提前 {months} 个月还清贷款，节省 {amount} 利息。",
        prepaymentBenefitRecast: "您的月供将降至 {amount}/月，还款期限不变。",
    },
}
