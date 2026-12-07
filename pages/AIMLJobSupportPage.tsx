import React from 'react';
import { Link } from 'react-router-dom';
import SEOHead from '../components/SEOHead';
import QuoteForm from '../components/QuoteForm';
import FAQSection from '../components/FAQSection';

const schema = {
  "@context": "https://schema.org",
  "@type": "Service",
  "name": "AI/ML Engineer Job Support India",
  "provider": { "@type": "Organization", "name": "CloudOpsDesk", "url": "https://cloudopsdesk.in" },
  "serviceType": "AI ML Job Support",
  "description": "Real-time job support for AI/ML Engineers working with Python, TensorFlow, PyTorch, LangChain, MLOps and Generative AI in India.",
  "areaServed": { "@type": "Country", "name": "India" }
};

const AIMLJobSupportPage: React.FC = () => {
  return (
    <>
      <SEOHead
        title="AI/ML Job Support India | TensorFlow & LangChain"
        description="Real-time AI/ML job support for engineers. Get help with ML models, MLOps, LLMs, Python, TensorFlow, PyTorch & LangChain from senior experts."
        canonical="/ai-ml-job-support"
        keywords="ai engineer job support, machine learning job support india, mlops job support, llm engineer support, ai ml job support india, generative ai support, tensorflow help india"
        schema={schema}
      />
      <section className="pt-32 pb-20 px-4 max-w-6xl mx-auto">
        <h1 className="text-4xl md:text-5xl font-black text-slate-900 dark:text-white mb-6">
          AI/ML Engineer Job Support India
        </h1>
        <p className="text-lg text-slate-600 dark:text-slate-300 mb-8 max-w-3xl">
          Need help with ML model training, LLM integration, MLOps pipelines, or GenAI applications? Our senior AI/ML engineers provide real-time support for production machine learning and GenAI work.
        </p>

        <div className="grid md:grid-cols-2 gap-8 mb-12">
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-sm">
            <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">Technologies We Support</h2>
            <ul className="space-y-3 text-slate-600 dark:text-slate-300">
              <li>🐍 Python, Jupyter, NumPy, Pandas, Scikit-learn</li>
              <li>🧠 TensorFlow, Keras, PyTorch</li>
              <li>🔗 LangChain, LlamaIndex, OpenAI APIs</li>
              <li>🚀 MLflow, Kubeflow, SageMaker</li>
              <li>📊 Feature engineering & data preprocessing</li>
              <li>🤖 Generative AI, RAG, Prompt Engineering</li>
              <li>☁️ AWS SageMaker, Azure ML, Vertex AI</li>
              <li>🐳 MLOps, model deployment, monitoring</li>
            </ul>
          </div>
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-sm">
            <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">Common Tasks We Help With</h2>
            <ul className="space-y-3 text-slate-600 dark:text-slate-300">
              <li>• ML model development & training</li>
              <li>• LLM fine-tuning & RAG implementation</li>
              <li>• MLOps pipeline setup & automation</li>
              <li>• Model deployment to production</li>
              <li>• Data preprocessing & feature engineering</li>
              <li>• Model evaluation & hyperparameter tuning</li>
              <li>• GenAI application development</li>
              <li>• A/B testing & model monitoring</li>
            </ul>
          </div>
        </div>

        <div className="bg-purple-50 dark:bg-purple-900/10 border border-purple-200 dark:border-purple-800 rounded-2xl p-8 mb-10">
          <h2 className="text-xl font-black text-slate-900 dark:text-white mb-3">Help With Newer GenAI Work</h2>
          <p className="text-slate-600 dark:text-slate-300">Many AI/ML roles now include work that was rare in ML teams until recently: LLM integration, RAG pipelines, evaluation and MLOps. If you're in a new AI/ML role and your team expects you to deliver this quickly, our AI/ML job support gives you an experienced engineer to work through it with.</p>
        </div>

        {/* AI/ML Industry Context */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-sm mb-10">
          <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">AI/ML Engineering in Production</h2>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
            The explosion of generative AI, large language models, and enterprise AI adoption has created strong demand for ML engineers who can build production AI systems. Companies are racing to integrate LLMs, build RAG pipelines, deploy ML models at scale, and implement responsible AI practices. As a result, many professionals enter AI/ML roles without prior production experience.
          </p>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
            Our AI/ML job support bridges this gap by providing expert guidance on real-world AI engineering tasks — from fine-tuning foundation models and building vector databases to implementing MLOps pipelines and deploying models on cloud platforms. Whether you are working with TensorFlow, PyTorch, LangChain, Hugging Face, or custom ML frameworks, our engineers can work through it with you.
          </p>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-sm mb-10">
          <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">AI/ML Problems We Help You Solve</h2>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
            ML work fails in ways that are hard to search for. The model trains, but the results are wrong, slow or expensive. These are typical issues in AI/ML job support sessions:
          </p>
          <ul className="space-y-3 text-slate-600 dark:text-slate-300 mb-4">
            <li>• CUDA out of memory errors while fine-tuning, and fixing them with smaller batches, gradient accumulation, mixed precision or LoRA adapters.</li>
            <li>• Version conflicts between PyTorch, CUDA drivers and libraries such as transformers or bitsandbytes that stop a training script from starting.</li>
            <li>• RAG answers that ignore the right documents because of poor chunk size and overlap, a different embedding model at index time and query time, or missing metadata filters.</li>
            <li>• LLM responses that break your JSON parser, and adding schema validation, retries or structured output features to make them reliable.</li>
            <li>• A model that scores well offline but performs worse in production, often because features are computed differently at training time and serving time.</li>
            <li>• SageMaker or Vertex AI endpoints failing health checks because the container does not respond on the expected port or ping route.</li>
            <li>• Evaluation mistakes such as data leakage, the wrong metric for an imbalanced dataset, or a test set that overlaps with training data.</li>
          </ul>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
            In most of these cases, the first step is the same: make the problem measurable. A small evaluation set, a fixed random seed or a logged experiment in MLflow turns "the model feels worse" into something you can debug and explain to your lead.
          </p>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-sm mb-10">
          <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">A Typical AI/ML Job Support Session</h2>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
            Here is a common GenAI example. Your team built a RAG chatbot over internal documents, and users say it keeps giving vague or wrong answers.
          </p>
          <ul className="space-y-3 text-slate-600 dark:text-slate-300 mb-4">
            <li>1. You share the pipeline code, a few failing questions and the expected answers. You keep any confidential data on your own screen.</li>
            <li>2. On the call, you print the retrieved chunks for each failing question. Often the right passage is missing entirely, which points at retrieval rather than the LLM.</li>
            <li>3. You check how documents are split. Tables and headings may be cut in half, or chunks may be too large to match a specific question.</li>
            <li>4. You try a different chunking approach and add metadata such as document type, then re-index a sample.</li>
            <li>5. You build a small evaluation set of questions and compare results before and after, rather than judging by eye.</li>
            <li>6. The engineer suggests next steps, such as adding a reranker, and explains the trade-offs in latency and cost.</li>
          </ul>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
            Much of this is plain Python and data handling. For help with the surrounding services, see <Link to="/python-job-support" className="text-primary-600 dark:text-primary-400 underline underline-offset-2">Python job support</Link>. If the bottleneck is upstream data pipelines, <Link to="/data-engineer-job-support" className="text-primary-600 dark:text-primary-400 underline underline-offset-2">data engineer job support</Link> is a better fit.
          </p>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
            Before the call, write down what good output looks like, collect a handful of failing examples, and note your model, framework and library versions. For training issues, have the config and the last training logs ready. This makes it much faster to tell whether the problem is in the data, the model or the serving code.
          </p>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-sm mb-10">
          <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">Sessions in IST, US and UK Hours</h2>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
            Model training jobs and batch inference often run overnight. Results land in the morning, and that is when questions start. If you work for a US team, your review meetings may fall in the Indian night. If you work with a UK team, their day overlaps with your afternoon and evening.
          </p>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
            We offer AI/ML sessions during the IST day, in a UK-overlap window and in a US-overlap window. For long-running work such as a fine-tuning run or an MLOps setup, it helps to book a series of sessions at the same time each day so the engineer can follow your progress.
          </p>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
            GPU time is expensive, so it helps to plan with an engineer before you start a large run. A short review of your config, data split and evaluation plan can save a failed overnight job. For urgent production issues, share the error and your time zone and we will tell you when an engineer can join.
          </p>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-sm mb-10">
          <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">Who This Is For</h2>
          <ul className="space-y-3 text-slate-600 dark:text-slate-300 mb-4">
            <li>• Data scientists who now need to deploy and monitor models, not only build notebooks.</li>
            <li>• Backend developers asked to add LLM features to an existing product.</li>
            <li>• ML engineers moving to a new stack, for example from on-premises GPUs to SageMaker or Vertex AI.</li>
            <li>• Anyone who wants a structured base alongside support through our <Link to="/ai-ml-training" className="text-primary-600 dark:text-primary-400 underline underline-offset-2">AI/ML training</Link>.</li>
          </ul>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
            Your models, data and API keys stay on your side. You run the notebooks and scripts; the engineer reviews and explains over screen share. If you need to show data, use a masked or synthetic sample.
          </p>
        </div>

        <FAQSection faqs={[
          { question: 'What AI/ML technologies do you support?', answer: 'We provide support for TensorFlow, PyTorch, scikit-learn, Hugging Face Transformers, LangChain, LlamaIndex, OpenAI API, vector databases (Pinecone, Weaviate, ChromaDB), MLflow, Kubeflow, SageMaker, Vertex AI, and Azure ML. We cover both traditional ML and modern generative AI workflows.' },
          { question: 'Can you help with LLM integration and RAG pipelines?', answer: 'Yes, this is one of our most requested services. We help with building RAG (Retrieval Augmented Generation) pipelines, fine-tuning LLMs, prompt engineering, embedding generation, vector store setup, and integrating LLMs into production applications using LangChain, LlamaIndex, or custom frameworks.' },
          { question: 'Do you support MLOps and model deployment?', answer: 'Absolutely. We cover the full MLOps lifecycle including model training pipelines, experiment tracking (MLflow, W&B), model serving (TorchServe, TF Serving, FastAPI), containerization, CI/CD for ML, monitoring for data drift, and deployment on AWS SageMaker, GCP Vertex AI, and Azure ML.' },
          { question: 'Is support available for data science tasks like EDA and feature engineering?', answer: 'Yes, we help with exploratory data analysis, feature engineering, data preprocessing, statistical analysis, A/B testing, and building ML pipelines from data to prediction. Our experts use pandas, NumPy, Spark ML, and cloud-native data tools.' },
          { question: 'Can I get help with deep learning and computer vision projects?', answer: 'Yes, we support deep learning projects including CNNs for image classification, object detection (YOLO, Faster R-CNN), NLP models, transformer architectures, GANs, and reinforcement learning. Our engineers have worked on production deep learning systems.' },
          { question: 'How is AI/ML job support different from online courses?', answer: 'Online courses teach theory with toy datasets. Our support helps you with your actual work tasks — real data, production constraints, and company-specific requirements. You learn by solving real problems with an expert guiding you, which builds genuine competence much faster than passive learning.' },
        ]} />

        {/* Related Services — Internal Linking */}
        <div className="mb-10">
          <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">Explore More Services</h2>
          <div className="flex flex-wrap gap-3">
            <Link to="/data-engineer-job-support" className="px-4 py-2 bg-white dark:bg-slate-800 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-primary-500 transition-colors">Data Engineer Support</Link>
            <Link to="/full-stack-job-support" className="px-4 py-2 bg-white dark:bg-slate-800 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-primary-500 transition-colors">Full Stack Support</Link>
            <Link to="/cloud-job-support" className="px-4 py-2 bg-white dark:bg-slate-800 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-primary-500 transition-colors">Cloud Support</Link>
            <Link to="/mock-interview-preparation" className="px-4 py-2 bg-white dark:bg-slate-800 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-primary-500 transition-colors">Mock Interview</Link>
            <Link to="/corporate-training" className="px-4 py-2 bg-white dark:bg-slate-800 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-primary-500 transition-colors">Corporate Training</Link>
            <Link to="/python-job-support" className="px-4 py-2 bg-white dark:bg-slate-800 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-primary-500 transition-colors">Python Job Support</Link>
            <Link to="/ai-ml-training" className="px-4 py-2 bg-white dark:bg-slate-800 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-primary-500 transition-colors">AI/ML Training</Link>
          </div>
        </div>

        <QuoteForm />
      </section>
    </>
  );
};

export default AIMLJobSupportPage;
