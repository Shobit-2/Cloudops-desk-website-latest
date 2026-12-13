import React from 'react';
import { Link } from 'react-router-dom';
import SEOHead from '../components/SEOHead';
import QuoteForm from '../components/QuoteForm';
import EthicsNote from '../components/EthicsNote';
import FAQSection from '../components/FAQSection';

const schema = {
  "@context": "https://schema.org",
  "@type": "Service",
  "name": "AI/ML Job Support: MLOps, LLMs and RAG",
  "provider": { "@type": "Organization", "name": "CloudOpsDesk", "url": "https://cloudopsdesk.in" },
  "serviceType": "AI ML Job Support",
  "description": "Screen-share job support for AI/ML engineers working with Python, PyTorch, TensorFlow, LangChain, MLOps, LLM serving and RAG, in IST, UK and US hours.",
  "areaServed": "Worldwide"
};

const AIMLJobSupportPage: React.FC = () => {
  return (
    <>
      <SEOHead
        title="AI/ML Job Support: MLOps, LLM & RAG Engineer Help"
        description="AI/ML job support from working engineers: screen-share help with MLOps pipelines, model serving, LLM apps, RAG, PyTorch and TensorFlow, in IST, UK and US hours."
        canonical="/ai-ml-job-support"
        keywords="ai ml job support, mlops job support, llm job support, ai engineer job support, machine learning job support india, mlops job support, llm engineer support, ai ml job support india, generative ai support, tensorflow help india"
        schema={schema}
      />
      <section className="pt-32 pb-20 px-4 max-w-6xl mx-auto">
        <h1 className="text-4xl md:text-5xl font-black text-slate-900 dark:text-white mb-6">
          AI/ML Job Support: MLOps, LLMs and RAG
        </h1>
        <p className="text-lg text-slate-600 dark:text-slate-300 mb-8 max-w-3xl">
          Model training that runs out of GPU memory, a RAG chatbot that gives wrong answers, an MLOps pipeline nobody on the team has built before? Our AI/ML job support pairs you with a working ML engineer over screen share. You run the code; they help you find the cause and fix it. AI/ML is one part of our <Link to="/job-support" className="text-primary-700 dark:text-primary-400 underline underline-offset-2">online job support</Link> service.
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
          <p className="text-slate-600 dark:text-slate-300">Many AI/ML roles now include work that was rare in ML teams until recently: LLM integration, RAG pipelines, evaluation and MLOps. If you're in a new AI/ML role and your team expects you to deliver this quickly, AI/ML job support gives you an experienced engineer to work through it with.</p>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-sm mb-10">
          <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">MLOps and LLM Serving Work We Help With</h2>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
            Getting a model to work in a notebook is the first half. Most AI/ML job support requests are about the second half: running it reliably, cheaply and repeatably.
          </p>
          <ul className="space-y-3 text-slate-600 dark:text-slate-300 mb-4">
            <li>• <strong className="text-slate-900 dark:text-white">Experiment tracking and the model registry.</strong> Logging runs, parameters and artifacts in MLflow, and promoting models with registry aliases such as &quot;champion&quot; (newer MLflow versions deprecate the old Staging/Production stages).</li>
            <li>• <strong className="text-slate-900 dark:text-white">Training pipelines.</strong> Turning notebook steps into a Kubeflow, SageMaker or Vertex AI pipeline with cached steps, so a change to evaluation doesn&apos;t retrain from scratch.</li>
            <li>• <strong className="text-slate-900 dark:text-white">GPUs on Kubernetes.</strong> Pods stuck in Pending because the node has no allocatable <code>nvidia.com/gpu</code> resource, usually a missing NVIDIA device plugin, driver or node taint toleration.</li>
            <li>• <strong className="text-slate-900 dark:text-white">LLM serving.</strong> Choosing between a hosted API and self-hosting with a server such as vLLM, sizing GPU memory for the model plus its KV cache, and tracking latency and token cost per request.</li>
            <li>• <strong className="text-slate-900 dark:text-white">Evaluation and monitoring.</strong> Building a fixed evaluation set for an LLM or RAG app, measuring retrieval and answer quality, and alerting on data drift for classic models.</li>
            <li>• <strong className="text-slate-900 dark:text-white">Guardrails.</strong> Validating structured output, limiting what tools an agent can call, and handling prompt injection in retrieved documents.</li>
          </ul>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
            The platform side of this, such as clusters, CI/CD and infrastructure as code, overlaps with <Link to="/devops-job-support" className="text-primary-700 dark:text-primary-400 underline underline-offset-2">DevOps job support</Link> and <Link to="/cloud-job-support" className="text-primary-700 dark:text-primary-400 underline underline-offset-2">cloud job support</Link>; we can bring in an engineer from either area for the same session.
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
            Much of this is plain Python and data handling. For help with the surrounding services, see <Link to="/python-job-support" className="text-primary-700 dark:text-primary-400 underline underline-offset-2">Python job support</Link>. If the bottleneck is upstream data pipelines, <Link to="/data-engineer-job-support" className="text-primary-700 dark:text-primary-400 underline underline-offset-2">data engineer job support</Link> is a better fit.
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
            <li>• Anyone who wants a structured base alongside support through our <Link to="/ai-ml-training" className="text-primary-700 dark:text-primary-400 underline underline-offset-2">AI/ML training</Link>.</li>
          </ul>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
            Your models, data and API keys stay on your side. You run the notebooks and scripts; the engineer reviews and explains over screen share. If you need to show data, use a masked or synthetic sample.
          </p>
        </div>

        <FAQSection faqs={[
          { question: 'What AI/ML technologies do you support?', answer: 'We provide support for TensorFlow, PyTorch, scikit-learn, Hugging Face Transformers, LangChain, LlamaIndex, OpenAI API, vector databases (Pinecone, Weaviate, ChromaDB), MLflow, Kubeflow, SageMaker, Vertex AI, and Azure ML. We cover both traditional ML and modern generative AI workflows.' },
          { question: 'Can you help with LLM integration and RAG pipelines?', answer: 'Yes. We help with building RAG (Retrieval Augmented Generation) pipelines, fine-tuning LLMs, prompt engineering, embedding generation, vector store setup, and integrating LLMs into production applications using LangChain, LlamaIndex, or custom frameworks.' },
          { question: 'Do you support MLOps and model deployment?', answer: 'Yes. We cover the MLOps lifecycle, including model training pipelines, experiment tracking (MLflow, W&B), model serving (TorchServe, TF Serving, FastAPI), containerization, CI/CD for ML, monitoring for data drift, and deployment on AWS SageMaker, GCP Vertex AI, and Azure ML.' },
          { question: 'Is support available for data science tasks like EDA and feature engineering?', answer: 'Yes, we help with exploratory data analysis, feature engineering, data preprocessing, statistical analysis, A/B testing, and building ML pipelines from data to prediction. Our experts use pandas, NumPy, Spark ML, and cloud-native data tools.' },
          { question: 'Can I get help with deep learning and computer vision projects?', answer: 'Yes. We support deep learning projects, including CNNs for image classification, object detection (YOLO, Faster R-CNN), NLP models, transformer architectures, GANs and reinforcement learning.' },
          { question: 'How is AI/ML job support different from online courses?', answer: 'Courses teach concepts on clean example datasets. Job support works on your actual task, with your data, your constraints and your team\'s stack. You do the work and an engineer guides you, so you can explain and maintain the result afterwards.' },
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

        <EthicsNote />
        <QuoteForm />
      </section>
    </>
  );
};

export default AIMLJobSupportPage;
