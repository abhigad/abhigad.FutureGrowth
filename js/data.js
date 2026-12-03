/* Generated from data/kpiData.json so the dashboard runs from file:// without a server. */
window.FG_DATA = {
  "meta": {
    "company": "FutureGrowth Investments",
    "platform": "Advisor Opportunity Intelligence Platform",
    "version": "3.1",
    "currency": "USD",
    "note": "Illustrative sample data for demonstration purposes."
  },
  "periods": [
    "Q1-2026",
    "Q2-2026",
    "Q3-2026",
    "Q4-2026"
  ],
  "regions": {
    "West": {
      "share": 0.4,
      "rate": {
        "engagement": 2.0,
        "freshness": 0.6,
        "accuracy": 0.1,
        "precision": 1.0,
        "hallucination": -0.6
      },
      "dq": 1.2
    },
    "East": {
      "share": 0.35,
      "rate": {
        "engagement": 0.5,
        "freshness": 0.2,
        "accuracy": 0.0,
        "precision": 0.2,
        "hallucination": -0.1
      },
      "dq": 0.2
    },
    "Central": {
      "share": 0.25,
      "rate": {
        "engagement": -3.5,
        "freshness": -1.2,
        "accuracy": -0.2,
        "precision": -1.8,
        "hallucination": 1.2
      },
      "dq": -2.4
    }
  },
  "products": {
    "ETF": {
      "share": 0.45,
      "rate": {
        "engagement": 3.0,
        "freshness": 0.8,
        "accuracy": 0.1,
        "precision": 1.5,
        "hallucination": -0.8
      },
      "dq": 1.0
    },
    "Mutual Fund": {
      "share": 0.3,
      "rate": {
        "engagement": -2.0,
        "freshness": -0.5,
        "accuracy": -0.1,
        "precision": -1.0,
        "hallucination": 0.5
      },
      "dq": -0.6
    },
    "SMA": {
      "share": 0.25,
      "rate": {
        "engagement": -1.5,
        "freshness": -0.6,
        "accuracy": 0.0,
        "precision": -0.6,
        "hallucination": 0.6
      },
      "dq": -0.8
    }
  },
  "series": {
    "nna": [
      1.7,
      2.0,
      2.3,
      2.6
    ],
    "aum": [
      212,
      224,
      238,
      250
    ],
    "engagement": [
      19,
      25,
      30,
      35
    ],
    "crossSell": [
      38,
      50,
      62,
      75
    ],
    "freshness": [
      91,
      93,
      95,
      96
    ],
    "accuracy": [
      97.8,
      98.4,
      98.8,
      99.1
    ],
    "precision": [
      84,
      87,
      90,
      92
    ],
    "hallucination": [
      13,
      11,
      9,
      7
    ]
  },
  "revenueSeries": [
    31,
    38,
    46,
    54
  ],
  "targets": {
    "nna": 2.5,
    "aum": 245,
    "engagement": 40,
    "crossSell": 70,
    "freshness": 95,
    "accuracy": 99.0,
    "precision": 90,
    "hallucination": 8
  },
  "funnel": [
    {
      "stage": "Eligible Advisors",
      "value": 15000
    },
    {
      "stage": "Onboarded & Activated",
      "value": 5250
    },
    {
      "stage": "Viewed Recommendation",
      "value": 3100
    },
    {
      "stage": "Acted on Opportunity",
      "value": 1200
    },
    {
      "stage": "Repeat Weekly Users",
      "value": 680
    }
  ],
  "funnelPeriodFactor": [
    0.46,
    0.64,
    0.82,
    1.0
  ],
  "dqDomains": [
    "Advisor",
    "Client",
    "Product",
    "Holdings",
    "Interaction",
    "Opportunity"
  ],
  "dqDimensions": [
    "Completeness",
    "Accuracy",
    "Freshness",
    "Consistency",
    "Uniqueness"
  ],
  "dqBase": [
    [
      98,
      97,
      96,
      95,
      99
    ],
    [
      94,
      93,
      91,
      92,
      96
    ],
    [
      99,
      98,
      97,
      96,
      99
    ],
    [
      95,
      96,
      94,
      91,
      97
    ],
    [
      88,
      90,
      86,
      87,
      93
    ],
    [
      93,
      94,
      95,
      92,
      95
    ]
  ],
  "lineage": {
    "nodes": [
      {
        "id": "crm",
        "label": "CRM",
        "sub": "Salesforce FSC",
        "layer": 0,
        "row": 0,
        "type": "Source",
        "owner": "Distribution Ops",
        "sla": "Hourly",
        "freshness": 97,
        "dq": 94,
        "volume": "1.8M rec/day",
        "desc": "Advisor, client and interaction records captured by field teams."
      },
      {
        "id": "acct",
        "label": "Portfolio Accounting",
        "sub": "Holdings & flows",
        "layer": 0,
        "row": 1,
        "type": "Source",
        "owner": "Finance Technology",
        "sla": "Daily",
        "freshness": 99,
        "dq": 96,
        "volume": "4.2M rec/day",
        "desc": "Positions, transactions, AUM and net new assets by account."
      },
      {
        "id": "mkt",
        "label": "Market & Product Data",
        "sub": "Reference + pricing",
        "layer": 0,
        "row": 2,
        "type": "Source",
        "owner": "Investment Office",
        "sla": "Intraday",
        "freshness": 98,
        "dq": 98,
        "volume": "0.6M rec/day",
        "desc": "Fund reference data, prices, ratings and fee schedules."
      },
      {
        "id": "mdm",
        "label": "Master Data Mgmt",
        "sub": "Golden records",
        "layer": 1,
        "row": 1,
        "type": "Governance",
        "owner": "Data Governance",
        "sla": "Daily",
        "freshness": 96,
        "dq": 97,
        "volume": "2.4M rec/day",
        "desc": "Entity resolution, survivorship rules and unique advisor/client IDs."
      },
      {
        "id": "oi",
        "label": "Opportunity Intelligence",
        "sub": "Certified data product",
        "layer": 2,
        "row": 1,
        "type": "Data Product",
        "owner": "Data Product Team",
        "sla": "Daily",
        "freshness": 96,
        "dq": 95,
        "volume": "0.9M rec/day",
        "desc": "Curated features and opportunity signals with published quality contracts."
      },
      {
        "id": "ai",
        "label": "AI Engine",
        "sub": "Rank + explain",
        "layer": 3,
        "row": 1,
        "type": "AI",
        "owner": "AI & Analytics",
        "sla": "Daily",
        "freshness": 94,
        "dq": 92,
        "volume": "120K recs/day",
        "desc": "Ranks next-best opportunities, generates explanations and applies guardrails."
      },
      {
        "id": "dash",
        "label": "Advisor Dashboard",
        "sub": "Workbench & reporting",
        "layer": 4,
        "row": 1,
        "type": "Consumption",
        "owner": "Digital Experience",
        "sla": "Real-time",
        "freshness": 94,
        "dq": 93,
        "volume": "35K sessions/wk",
        "desc": "Advisor-facing recommendations, executive reporting and feedback capture."
      }
    ],
    "edges": [
      [
        "crm",
        "mdm"
      ],
      [
        "acct",
        "mdm"
      ],
      [
        "mkt",
        "oi"
      ],
      [
        "mdm",
        "oi"
      ],
      [
        "oi",
        "ai"
      ],
      [
        "ai",
        "dash"
      ],
      [
        "oi",
        "dash"
      ]
    ]
  },
  "incidents": [
    {
      "id": "INC-2041",
      "domain": "Interaction",
      "issue": "Missing meeting outcome codes (Central)",
      "severity": "High",
      "owner": "Distribution Ops",
      "status": "In progress"
    },
    {
      "id": "INC-2038",
      "domain": "Holdings",
      "issue": "Late custodian file for SMA accounts",
      "severity": "Medium",
      "owner": "Finance Tech",
      "status": "Monitoring"
    },
    {
      "id": "INC-2033",
      "domain": "Client",
      "issue": "Duplicate household IDs after merge",
      "severity": "Medium",
      "owner": "Data Governance",
      "status": "Resolved"
    },
    {
      "id": "INC-2029",
      "domain": "Opportunity",
      "issue": "Stale propensity features for 2% advisors",
      "severity": "Low",
      "owner": "AI & Analytics",
      "status": "Resolved"
    }
  ],
  "opportunities": [
    {
      "theme": "Core ETF rebalancing",
      "advisors": 1840,
      "nna": 0.62,
      "conf": 91
    },
    {
      "theme": "Retirement income conversion",
      "advisors": 1325,
      "nna": 0.48,
      "conf": 88
    },
    {
      "theme": "Tax-managed SMA upgrade",
      "advisors": 910,
      "nna": 0.41,
      "conf": 86
    },
    {
      "theme": "Target-date to SMA migration",
      "advisors": 740,
      "nna": 0.29,
      "conf": 82
    },
    {
      "theme": "Fixed income ladder refresh",
      "advisors": 655,
      "nna": 0.22,
      "conf": 84
    }
  ],
  "catalog": [
    {
      "name": "Growth ETF",
      "type": "ETF",
      "risk": 4.5,
      "income": 1,
      "tax": 4,
      "fee": 0.12,
      "nnaPerAdvisor": 0.34
    },
    {
      "name": "Dividend Income ETF",
      "type": "ETF",
      "risk": 2.5,
      "income": 5,
      "tax": 4,
      "fee": 0.15,
      "nnaPerAdvisor": 0.26
    },
    {
      "name": "Balanced Mutual Fund",
      "type": "Mutual Fund",
      "risk": 3.0,
      "income": 3,
      "tax": 2,
      "fee": 0.62,
      "nnaPerAdvisor": 0.21
    },
    {
      "name": "Target-Date Mutual Fund",
      "type": "Mutual Fund",
      "risk": 2.8,
      "income": 3,
      "tax": 2,
      "fee": 0.45,
      "nnaPerAdvisor": 0.18
    },
    {
      "name": "Direct-Indexed SMA",
      "type": "SMA",
      "risk": 3.8,
      "income": 2,
      "tax": 5,
      "fee": 0.35,
      "nnaPerAdvisor": 0.52
    },
    {
      "name": "Tax-Managed Income SMA",
      "type": "SMA",
      "risk": 2.2,
      "income": 4,
      "tax": 5,
      "fee": 0.4,
      "nnaPerAdvisor": 0.44
    },
    {
      "name": "Global Equity Mutual Fund",
      "type": "Mutual Fund",
      "risk": 4.2,
      "income": 1,
      "tax": 2,
      "fee": 0.78,
      "nnaPerAdvisor": 0.24
    }
  ]
};
