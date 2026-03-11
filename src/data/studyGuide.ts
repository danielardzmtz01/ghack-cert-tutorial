export interface Chapter {
  id: number;
  title: string;
  summary: string;
  keyConcepts: string[];
}

export interface Certification {
  id: string;
  title: string;
  chapters: Chapter[];
}

export const certifications: Certification[] = [
  {
    id: "ml-engineer",
    title: "Professional Machine Learning Engineer",
    chapters: [
      {
        id: 1,
        title: "Framing ML Problems",
        summary: "Translating business challenges into clear ML problems. Identifying stakeholders, defining business impact, and determining if ML is the right solution. Covers Supervised, Unsupervised, and Semi-supervised learning, plus Classification, Regression, Forecasting, and Clustering.",
        keyConcepts: ["Precision", "Recall", "F1 Score", "AUC-ROC", "AUC-PR", "MAE", "RMSE", "Responsible AI"]
      },
      {
        id: 2,
        title: "Exploring Data and Building Data Pipelines",
        summary: "Focuses on data collection, cleaning, and EDA. Covers visualization (Univariate/Bivariate), statistics (Mean, Median, Mode, Correlation), and data quality (Reliability, Scaling, Clipping, Z-score).",
        keyConcepts: ["TFDV", "Data Leakage", "Imbalanced Data", "Data Skew", "Imputation"]
      },
      {
        id: 3,
        title: "Feature Engineering",
        summary: "Transformation of raw data into useful features. Encoding (One-Hot, Hashing, Embeddings), Feature Crosses, and Feature Selection (PCA).",
        keyConcepts: ["tf.Transform", "tf.data API", "Cloud Data Fusion", "Dataprep", "Feature Hashing"]
      },
      {
        id: 4,
        title: "Choosing the Right ML Infrastructure",
        summary: "Selecting customization levels (Pretrained APIs, AutoML, Custom Training) and hardware (CPU, GPU, TPU). Covers prediction modes (Online vs Batch) and Edge computing.",
        keyConcepts: ["Vision AI", "AutoML Tables", "TPU vs GPU", "Edge TPU", "ML Kit"]
      },
      {
        id: 5,
        title: "Architecting ML Solutions",
        summary: "Designing reliable systems using Vertex AI, GCS, BigQuery, and Feature Store. Automation via Vertex AI Pipelines, Kubeflow, and Cloud Composer.",
        keyConcepts: ["Vertex AI Feature Store", "Bigtable", "Memorystore", "Cloud Composer", "Kubeflow"]
      },
      {
        id: 6,
        title: "Building Secure ML Pipelines",
        summary: "Security, privacy, and compliance. Encryption (at rest, in transit, in use), IAM, VPC Service Controls, and PII/PHI protection.",
        keyConcepts: ["VPC Service Controls", "Cloud DLP", "Federated Learning", "Differential Privacy", "Healthcare API"]
      },
      {
        id: 7,
        title: "Model Building",
        summary: "Deep learning architectures (ANN, DNN, CNN, RNN) and training fundamentals (Loss functions, Hyperparameters). Parallelism strategies (Data vs Model).",
        keyConcepts: ["Transfer Learning", "Data Augmentation", "L1/L2 Regularization", "Dropout", "Bias vs Variance"]
      },
      {
        id: 8,
        title: "Model Training and Hyperparameter Tuning",
        summary: "End-to-end workflow: Ingestion (Pub/Sub, Dataflow), Development (Vertex AI Workbench), and Tuning (Vertex AI Vizier).",
        keyConcepts: ["Vertex AI Vizier", "Bayesian Optimization", "Distributed Training", "Reduction Server", "Dataflow"]
      },
      {
        id: 9,
        title: "Model Explainability on Vertex AI",
        summary: "Understanding model predictions for trust and compliance. Global vs Local explainability.",
        keyConcepts: ["Sampled Shapley", "Integrated Gradients", "XRAI", "What-If Tool", "Feature Attribution"]
      },
      {
        id: 10,
        title: "Scaling Models in Production",
        summary: "Strategies for high-performance serving. TensorFlow Serving, Static vs Dynamic features, and Traffic Splitting.",
        keyConcepts: ["TensorFlow Serving", "SignatureDef", "Traffic Splitting", "Canary Deployment", "A/B Testing"]
      },
      {
        id: 11,
        title: "Designing ML Training Pipelines",
        summary: "Automating workflows for reproducibility. Kubeflow Pipelines, Vertex AI Pipelines, and TFX components.",
        keyConcepts: ["TFX", "ExampleGen", "StatisticsGen", "SchemaGen", "Continuous Training (CT)"]
      },
      {
        id: 12,
        title: "Model Monitoring, Tracking, and Auditing",
        summary: "Ensuring models remain effective. Monitoring for Concept Drift and Data Drift. Tracking lineage with Vertex ML Metadata.",
        keyConcepts: ["Concept Drift", "Data Drift", "Training-Serving Skew", "Vertex ML Metadata", "Lineage"]
      },
      {
        id: 13,
        title: "Maintaining ML Solutions (MLOps)",
        summary: "Operational side of ML. Maturity levels (0, 1, 2), retraining policies, and Vertex AI Feature Store.",
        keyConcepts: ["MLOps Maturity Levels", "Continuous Training", "Feature Store", "Retraining Triggers"]
      },
      {
        id: 14,
        title: "BigQuery ML",
        summary: "Building models directly in BigQuery using SQL. Supports Linear/Logistic Regression, K-Means, ARIMA+, and DNN.",
        keyConcepts: ["CREATE MODEL", "ML.EVALUATE", "ML.PREDICT", "ML.GLOBAL_EXPLAIN", "TRANSFORM clause"]
      }
    ]
  },
  {
    id: "cloud-architect",
    title: "Professional Cloud Architect",
    chapters: [
      {
        id: 1,
        title: "Section 1: Designing and planning a cloud solution architecture",
        summary: "Designing solution infrastructures that meet business and technical requirements. Includes designing network, storage, and compute resources, creating migration plans, and envisioning future state improvements.",
        keyConcepts: ["Business Requirements (SLA, SLO, RTO, RPO)", "Technical Requirements (High Availability, Scalability, Reliability)", "Network Design (VPC, Hybrid Connectivity)", "Storage Selection (GCS, Cloud SQL, Spanner, Bigtable)", "Compute Selection (GCE, GKE, Cloud Run, App Engine)"]
      },
      {
        id: 2,
        title: "Section 2: Managing and provisioning a cloud solution infrastructure",
        summary: "Configuring network topologies, individual storage systems, and compute systems. Focuses on the practical implementation and management of cloud resources.",
        keyConcepts: ["VPC Configuration (Subnets, Firewalls, Peering)", "Storage Management (IAM, Lifecycle Policies, Encryption)", "Compute Management (Instance Groups, Autoscaling, GKE Clusters)", "Infrastructure as Code (Terraform, Deployment Manager)"]
      },
      {
        id: 3,
        title: "Section 3: Designing for security and compliance",
        summary: "Designing for security and compliance. Includes identity and access management, data protection, and meeting regulatory requirements.",
        keyConcepts: ["IAM (Roles, Service Accounts, Groups)", "Cloud Armor", "Cloud DLP", "Cloud KMS", "VPC Service Controls", "Compliance (GDPR, HIPAA, PCI-DSS)"]
      },
      {
        id: 4,
        title: "Section 4: Analyzing and optimizing business and technical processes",
        summary: "Analyzing and defining business and technical processes. Designing for resilience and developing planning methods to ensure reliability in production.",
        keyConcepts: ["Software Development Lifecycle (SDLC)", "Continuous Integration/Continuous Deployment (CI/CD)", "Disaster Recovery Planning", "Resilience Testing", "Capacity Planning"]
      },
      {
        id: 5,
        title: "Section 5: Managing implementation",
        summary: "Advising development and operation teams to ensure successful deployment. Interacting with Google Cloud programmatically using SDKs and APIs.",
        keyConcepts: ["Google Cloud SDK (gcloud, gsutil, bq)", "Cloud APIs", "Cloud Build", "Cloud Functions", "Testing and Validation Strategies"]
      },
      {
        id: 6,
        title: "Section 6: Ensuring solution and operations reliability",
        summary: "Monitoring, logging, profiling, and alerting. Deployment and release management, and assisting with production support.",
        keyConcepts: ["Cloud Monitoring", "Cloud Logging", "Cloud Trace", "Cloud Profiler", "Error Reporting", "SRE Principles", "Incident Management"]
      },
      {
        id: 7,
        title: "Case Studies Analysis",
        summary: "Applying architectural principles to real-world scenarios. Analyzing business and technical requirements for specific case studies.",
        keyConcepts: ["EHR Healthcare", "Helicopter Racing League", "Mountkirk Games", "TerramEarth", "Case Study Analysis Framework"]
      }
    ]
  },
  {
    id: "cloud-engineer",
    title: "Associate Cloud Engineer",
    chapters: [
      {
        id: 1,
        title: "Setting up a Cloud Solution Environment",
        summary: "Projects, billing, and IAM. Using the Cloud Console and gcloud CLI.",
        keyConcepts: ["Resource Hierarchy", "Billing Accounts", "IAM Roles", "Cloud SDK"]
      },
      {
        id: 2,
        title: "Planning and Configuring a Cloud Solution",
        summary: "Estimating costs and planning compute/storage resources.",
        keyConcepts: ["Pricing Calculator", "Quotas", "Network Tiers"]
      },
      {
        id: 3,
        title: "Deploying and Implementing a Cloud Solution",
        summary: "Deploying GCE instances, GKE clusters, and App Engine applications.",
        keyConcepts: ["Deployment Manager", "Container Registry", "Cloud Build"]
      },
      {
        id: 4,
        title: "Ensuring Successful Operation",
        summary: "Monitoring, logging, and managing resources.",
        keyConcepts: ["Health Checks", "Alerting", "Audit Logs"]
      },
      {
        id: 5,
        title: "Configuring Access and Security",
        summary: "Managing IAM roles and service accounts. Configuring network security.",
        keyConcepts: ["Service Accounts", "Custom Roles", "Firewall Rules", "VPC Peering"]
      },
      {
        id: 6,
        title: "Managing Compute Resources",
        summary: "Managing GCE, GKE, and App Engine. Focuses on autoscaling and instance groups.",
        keyConcepts: ["MIGs", "GKE Autoscaling", "App Engine Versions", "Cloud Run"]
      },
      {
        id: 7,
        title: "Managing Storage and Database Services",
        summary: "Managing GCS, Cloud SQL, and Spanner. Focuses on backups and replication.",
        keyConcepts: ["GCS Lifecycle", "Cloud SQL Backups", "Spanner Instances", "Bigtable Clusters"]
      },
      {
        id: 8,
        title: "Managing Network Resources",
        summary: "Managing VPCs, Load Balancers, and DNS. Focuses on connectivity and traffic management.",
        keyConcepts: ["VPC Flow Logs", "Cloud DNS", "Cloud Load Balancing", "Cloud Interconnect"]
      }
    ]
  },
  {
    id: "data-engineer",
    title: "Professional Data Engineer",
    chapters: [
      {
        id: 1,
        title: "Selecting Appropriate Storage Technologies",
        summary: "Choosing between SQL, NoSQL, and Object storage based on technical and business requirements. Covers Cloud Storage, Cloud SQL, Spanner, Bigtable, and BigQuery.",
        keyConcepts: ["Relational vs Non-relational", "Latency", "Throughput", "Consistency", "Availability"]
      },
      {
        id: 2,
        title: "Building and Operationalizing Storage Systems",
        summary: "Implementing and managing storage solutions. Focuses on schema design, indexing, and data lifecycle management.",
        keyConcepts: ["Schema Design", "Partitioning", "Clustering", "Lifecycle Management", "IAM for Storage"]
      },
      {
        id: 3,
        title: "Designing Data Pipelines",
        summary: "Architecting end-to-end data flows. Batch vs Stream processing, ETL vs ELT, and data ingestion strategies.",
        keyConcepts: ["Batch Processing", "Stream Processing", "ETL/ELT", "Pub/Sub", "Dataflow"]
      },
      {
        id: 4,
        title: "Building and Operationalizing Processing Infrastructure",
        summary: "Setting up and managing the compute resources for data processing. Covers Dataproc, Dataflow, and Cloud Build.",
        keyConcepts: ["Dataproc Clusters", "Dataflow Templates", "Autoscaling", "Preemptible VMs", "Cloud Build"]
      },
      {
        id: 5,
        title: "Designing Data Processing Systems",
        summary: "Creating robust systems for data transformation and analysis. Focuses on scalability, fault tolerance, and efficiency.",
        keyConcepts: ["Windowing", "Triggers", "Watermarks", "Side Inputs", "Stateful Processing"]
      },
      {
        id: 6,
        title: "Building and Operationalizing Data Processing Systems",
        summary: "Implementing data processing logic and managing production pipelines. Covers monitoring, logging, and error handling.",
        keyConcepts: ["Cloud Monitoring", "Cloud Logging", "Error Reporting", "Pipeline Monitoring", "Data Quality"]
      },
      {
        id: 7,
        title: "Operationalizing Machine Learning Models",
        summary: "Integrating ML into data workflows. Covers BigQuery ML, Vertex AI, and pretrained APIs.",
        keyConcepts: ["BigQuery ML", "AutoML", "Vertex AI", "Model Deployment", "Prediction APIs"]
      },
      {
        id: 8,
        title: "Building and Operationalizing ML Pipelines",
        summary: "Automating the ML lifecycle. Focuses on Vertex AI Pipelines, Kubeflow, and model monitoring.",
        keyConcepts: ["Vertex AI Pipelines", "Kubeflow", "Model Monitoring", "Feature Store", "Model Registry"]
      },
      {
        id: 9,
        title: "Ensuring Solution Quality",
        summary: "Designing for reliability, scalability, and performance. Covers testing, validation, and disaster recovery.",
        keyConcepts: ["Unit Testing", "Integration Testing", "Disaster Recovery", "High Availability", "Scalability"]
      },
      {
        id: 10,
        title: "Monitoring and Troubleshooting Data Systems",
        summary: "Identifying and resolving issues in data pipelines and storage systems. Focuses on performance tuning and cost optimization.",
        keyConcepts: ["Performance Tuning", "Cost Optimization", "Quotas", "Alerting", "Debugging"]
      },
      {
        id: 11,
        title: "Security and Compliance",
        summary: "Protecting data and meeting regulatory requirements. Covers encryption, IAM, and VPC Service Controls.",
        keyConcepts: ["Encryption at Rest/Transit", "CMEK/CSEK", "IAM Roles", "VPC Service Controls", "DLP API"]
      },
      {
        id: 12,
        title: "Case Studies and Architecture Patterns",
        summary: "Applying principles to real-world scenarios. Analyzing case studies like Flowing Corp and Mountkirk Games.",
        keyConcepts: ["Case Study Analysis", "Architecture Patterns", "Hybrid Cloud", "Multi-cloud", "Data Mesh"]
      }
    ]
  },
  {
    id: "security-engineer",
    title: "Professional Cloud Security Engineer",
    chapters: [
      {
        id: 1,
        title: "Configuring Access in a Cloud Solution Environment",
        summary: "Managing identities and access control. Configuring IAM roles and service accounts.",
        keyConcepts: ["IAM", "Cloud Identity", "Identity-Aware Proxy (IAP)", "Resource Hierarchy"]
      },
      {
        id: 2,
        title: "Configuring Network Security",
        summary: "Designing and implementing secure network architectures. Configuring firewalls, VPCs, and hybrid connectivity.",
        keyConcepts: ["VPC Service Controls", "Cloud Armor", "Cloud IDS", "Shared VPC"]
      },
      {
        id: 3,
        title: "Ensuring Data Protection",
        summary: "Implementing data encryption and protection strategies. Managing keys and sensitive data.",
        keyConcepts: ["Cloud KMS", "Cloud HSM", "Cloud DLP", "Encryption at rest/transit"]
      },
      {
        id: 4,
        title: "Managing Operations in a Cloud Solution Environment",
        summary: "Monitoring for security events and responding to incidents. Configuring logging and auditing.",
        keyConcepts: ["Cloud Logging", "Cloud Monitoring", "Security Command Center", "Cloud Audit Logs"]
      },
      {
        id: 5,
        title: "Ensuring Compliance",
        summary: "Meeting regulatory requirements and industry standards. Covers GDPR, HIPAA, and PCI-DSS.",
        keyConcepts: ["Compliance Reports", "Audit Logs", "VPC Service Controls", "Cloud Asset Inventory"]
      },
      {
        id: 6,
        title: "Securing Application Development",
        summary: "Securing the CI/CD pipeline and application code. Covers Binary Authorization and Cloud Build security.",
        keyConcepts: ["Binary Authorization", "Cloud Build", "Artifact Registry", "Container Analysis"]
      }
    ]
  },
  {
    id: "cloud-developer",
    title: "Professional Cloud Developer",
    chapters: [
      {
        id: 1,
        title: "Designing Cloud-Native Applications",
        summary: "Designing applications for the cloud. Covers microservices, serverless, and containerization strategies.",
        keyConcepts: ["Microservices", "Serverless", "Containers", "Event-driven Architecture", "Twelve-Factor App"]
      },
      {
        id: 2,
        title: "Building with Google Cloud Services",
        summary: "Developing applications using Google Cloud APIs and SDKs. Covers storage, databases, and messaging.",
        keyConcepts: ["Cloud SDK", "Cloud APIs", "Pub/Sub", "Cloud Storage", "Cloud SQL", "Spanner"]
      },
      {
        id: 3,
        title: "Testing and Debugging Applications",
        summary: "Developing and testing cloud applications. Covers unit testing, integration testing, and local development tools.",
        keyConcepts: ["Local Emulators", "Unit Testing", "Integration Testing", "Cloud Debugger", "Error Reporting"]
      },
      {
        id: 4,
        title: "Deploying Applications (CI/CD)",
        summary: "Automating application deployment. Covers Cloud Build, Cloud Deploy, and Artifact Registry.",
        keyConcepts: ["Cloud Build", "Cloud Deploy", "Artifact Registry", "CI/CD Pipelines", "Blue-Green Deployment"]
      },
      {
        id: 5,
        title: "Managing Application Performance",
        summary: "Monitoring and profiling cloud applications. Covers Cloud Monitoring, Cloud Logging, and Cloud Trace.",
        keyConcepts: ["Cloud Monitoring", "Cloud Logging", "Cloud Trace", "Cloud Profiler", "Latency Analysis"]
      },
      {
        id: 6,
        title: "Securing Applications",
        summary: "Implementing security best practices in application development. Covers IAM, secret management, and identity-aware proxy.",
        keyConcepts: ["Secret Manager", "Identity-Aware Proxy (IAP)", "IAM Roles", "OAuth 2.0", "Firebase Auth"]
      }
    ]
  },
  {
    id: "database-engineer",
    title: "Professional Cloud Database Engineer",
    chapters: [
      {
        id: 1,
        title: "Designing Scalable and Highly Available Databases",
        summary: "Designing database solutions on Google Cloud. Covers selecting the right database (SQL vs NoSQL), designing for high availability, and scalability.",
        keyConcepts: ["Cloud SQL", "Spanner", "Bigtable", "Firestore", "AlloyDB", "High Availability (HA)", "Read Replicas"]
      },
      {
        id: 2,
        title: "Managing and Provisioning Databases",
        summary: "Implementing and managing database instances. Covers provisioning, configuration, and managing database users and permissions.",
        keyConcepts: ["Instance Provisioning", "Database Flags", "IAM for Databases", "Cloud SQL Auth Proxy"]
      },
      {
        id: 3,
        title: "Migrating Databases to Google Cloud",
        summary: "Strategies and tools for migrating databases. Covers Database Migration Service (DMS), offline migration, and minimizing downtime.",
        keyConcepts: ["Database Migration Service (DMS)", "Change Data Capture (CDC)", "Homogeneous vs Heterogeneous Migration", "Schema Conversion"]
      },
      {
        id: 4,
        title: "Monitoring and Troubleshooting Databases",
        summary: "Ensuring database health and performance. Covers using Cloud Monitoring, Cloud Logging, and Query Insights.",
        keyConcepts: ["Query Insights", "Cloud Monitoring Dashboards", "Alerting", "Performance Schema", "Execution Plans"]
      },
      {
        id: 5,
        title: "Securing and Protecting Databases",
        summary: "Implementing security best practices. Covers encryption at rest and in transit, VPC Service Controls, and auditing.",
        keyConcepts: ["CMEK", "VPC Service Controls", "Audit Logging", "Data Masking", "Cloud KMS"]
      },
      {
        id: 6,
        title: "Automating and Operationalizing Database Solutions",
        summary: "Using automation to manage databases. Covers Infrastructure as Code (Terraform), Cloud Build, and automated backups.",
        keyConcepts: ["Terraform for Databases", "Automated Backups", "Point-in-Time Recovery (PITR)", "Maintenance Windows"]
      },
      {
        id: 7,
        title: "Performance Tuning and Optimization",
        summary: "Optimizing database performance for cost and efficiency. Covers indexing, query optimization, and resource scaling.",
        keyConcepts: ["Index Optimization", "Query Refactoring", "Vertical vs Horizontal Scaling", "Caching (Memorystore)"]
      },
      {
        id: 8,
        title: "Disaster Recovery and Business Continuity",
        summary: "Designing for resilience. Covers cross-region replication, failover procedures, and recovery time/point objectives.",
        keyConcepts: ["Cross-region Replicas", "Failover/Failback", "RTO/RPO", "Backup Validation"]
      }
    ]
  },
  {
    id: "network-engineer",
    title: "Professional Cloud Network Engineer",
    chapters: [
      {
        id: 1,
        title: "Designing and Planning Google Cloud Networks",
        summary: "Designing VPCs, subnets, and IP addressing. Covers Shared VPC, VPC Peering, and hybrid connectivity design.",
        keyConcepts: ["VPC Design", "IP Addressing", "Shared VPC", "VPC Peering", "Subnetting"]
      },
      {
        id: 2,
        title: "Implementing VPCs and Routing",
        summary: "Implementing VPCs, firewalls, and routing. Covers Cloud Router, BGP, and custom routes.",
        keyConcepts: ["Firewall Rules", "Cloud Router", "BGP", "Routes", "Network Tags"]
      },
      {
        id: 3,
        title: "Configuring Network Services",
        summary: "Configuring Load Balancing, Cloud DNS, and Cloud CDN for performance and availability.",
        keyConcepts: ["Cloud Load Balancing", "Cloud DNS", "Cloud CDN", "Cloud Armor", "IAP"]
      },
      {
        id: 4,
        title: "Implementing Hybrid Connectivity",
        summary: "Connecting on-premises networks to Google Cloud. Covers VPN, Interconnect, and Peering.",
        keyConcepts: ["Cloud VPN", "Cloud Interconnect", "Direct Peering", "Carrier Peering", "MACsec"]
      },
      {
        id: 5,
        title: "Managing Network Operations",
        summary: "Monitoring network performance and troubleshooting issues. Covers Network Intelligence Center and Flow Logs.",
        keyConcepts: ["Network Intelligence Center", "VPC Flow Logs", "Connectivity Tests", "Performance Dashboard"]
      },
      {
        id: 6,
        title: "Network Security and Compliance",
        summary: "Securing the network perimeter and internal traffic. Covers Cloud Armor, VPC Service Controls, and IDS.",
        keyConcepts: ["Cloud Armor", "VPC Service Controls", "Cloud IDS", "Packet Mirroring"]
      }
    ]
  },
  {
    id: "collaboration-engineer",
    title: "Professional Collaboration Engineer",
    chapters: [
      {
        id: 1,
        title: "Planning and Configuring Google Workspace",
        summary: "Setting up the Google Workspace environment. Covers domains, organizational units, and user management.",
        keyConcepts: ["Domain Management", "Organizational Units", "User Lifecycle", "Groups", "Admin Roles"]
      },
      {
        id: 2,
        title: "Managing User and Resource Lifecycles",
        summary: "Managing users, resources, and Shared Drives. Covers provisioning, deprovisioning, and access control.",
        keyConcepts: ["Shared Drives", "Resource Management", "Access Control", "Directory Sync", "Provisioning"]
      },
      {
        id: 3,
        title: "Configuring and Managing Mail",
        summary: "Configuring and managing Gmail. Covers routing, security, and compliance.",
        keyConcepts: ["Gmail Routing", "SPF/DKIM/DMARC", "Content Compliance", "Quarantine", "Spam Filtering"]
      },
      {
        id: 4,
        title: "Managing Google Workspace Services",
        summary: "Managing Google Workspace services like Drive, Calendar, and Meet for the organization.",
        keyConcepts: ["Drive & Docs", "Calendar Settings", "Google Meet", "Chat & Spaces", "App Access Control"]
      },
      {
        id: 5,
        title: "Content Governance and eDiscovery",
        summary: "Managing data retention and eDiscovery. Covers Google Vault and data export.",
        keyConcepts: ["Google Vault", "Retention Policies", "eDiscovery", "Data Export", "Legal Holds"]
      },
      {
        id: 6,
        title: "Security and Compliance in Workspace",
        summary: "Implementing security best practices. Covers 2SV, SSO, and data loss prevention.",
        keyConcepts: ["2-Step Verification", "SSO/SAML", "DLP for Workspace", "Security Center"]
      }
    ]
  },
  {
    id: "devops-engineer",
    title: "Professional Cloud DevOps Engineer",
    chapters: [
      {
        id: 1,
        title: "SRE Principles and Service Level Objectives",
        summary: "Implementing SRE principles. Covers SLIs, SLOs, and error budgets for service reliability.",
        keyConcepts: ["SLI/SLO/SLA", "Error Budgets", "Toil Reduction", "Incident Management", "Reliability"]
      },
      {
        id: 2,
        title: "Monitoring and Logging Strategies",
        summary: "Designing and implementing monitoring and logging. Covers Cloud Monitoring and Cloud Logging.",
        keyConcepts: ["Cloud Monitoring", "Cloud Logging", "Log-based Metrics", "Uptime Checks", "Dashboards"]
      },
      {
        id: 3,
        title: "Optimizing Service Performance",
        summary: "Monitoring and optimizing service performance. Covers Cloud Trace, Profiler, and Debugger.",
        keyConcepts: ["Cloud Trace", "Cloud Profiler", "Cloud Debugger", "Latency Analysis", "Resource Scaling"]
      },
      {
        id: 4,
        title: "CI/CD Pipeline Implementation",
        summary: "Automating the software delivery process. Covers Cloud Build, Cloud Deploy, and Artifact Registry.",
        keyConcepts: ["Cloud Build", "Cloud Deploy", "Artifact Registry", "Canary/Blue-Green", "GitOps"]
      },
      {
        id: 5,
        title: "Incident Management and Response",
        summary: "Responding to and managing service incidents. Covers post-mortems and root cause analysis.",
        keyConcepts: ["Incident Response", "Blame-free Post-mortems", "Root Cause Analysis", "On-call Rotation"]
      },
      {
        id: 6,
        title: "Security and Compliance in DevOps",
        summary: "Integrating security into the DevOps lifecycle (DevSecOps). Covers Binary Authorization and IAM.",
        keyConcepts: ["Binary Authorization", "IAM for CI/CD", "VPC Service Controls", "Secret Management"]
      }
    ]
  }
];

export const studyGuideData = certifications[0].chapters; // Default for backward compatibility
