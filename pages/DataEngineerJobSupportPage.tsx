import React from 'react';
import { Link } from 'react-router-dom';
import SEOHead from '../components/SEOHead';
import QuoteForm from '../components/QuoteForm';
import EthicsNote from '../components/EthicsNote';
import FAQSection from '../components/FAQSection';

const schema = {
  "@context": "https://schema.org",
  "@type": "Service",
  "name": "Data Engineer Job Support India",
  "provider": { "@type": "Organization", "name": "CloudOpsDesk", "url": "https://cloudopsdesk.in" },
  "serviceType": "Data Engineer Job Support",
  "description": "Real-time job support for Data Engineers working with Python, SQL, Spark, Snowflake, dbt, Airflow and other data tools in India.",
  "areaServed": { "@type": "Country", "name": "India" }
};

const DataEngineerJobSupportPage: React.FC = () => {
  return (
    <>
      <SEOHead
        title="Data Engineer Job Support | Python, SQL & Spark"
        description="Real-time data engineering job support. Get help with ETL pipelines, Spark, Snowflake, dbt, Airflow & SQL from senior data engineers in India."
        canonical="/data-engineer-job-support"
        keywords="data engineer job support india, python data engineer online job support, spark job support, snowflake support india, data engineering help, etl pipeline support"
        schema={schema}
      />
      <section className="pt-32 pb-20 px-4 max-w-6xl mx-auto">
        <h1 className="text-4xl md:text-5xl font-black text-slate-900 dark:text-white mb-6">
          Data Engineer Job Support India
        </h1>
        <p className="text-lg text-slate-600 dark:text-slate-300 mb-8 max-w-3xl">
          Need help with Spark jobs, ETL pipelines, Snowflake queries, or Airflow DAGs? Our senior data engineers provide real-time support to help you deliver complex data projects confidently. Data engineering is one part of our <Link to="/job-support" className="text-primary-700 dark:text-primary-400 underline underline-offset-2">online job support</Link> service.
        </p>

        <div className="grid md:grid-cols-2 gap-8 mb-12">
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-sm">
            <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">Technologies We Support</h2>
            <ul className="space-y-3 text-slate-600 dark:text-slate-300">
              <li>🐍 Python (PySpark, Pandas, NumPy)</li>
              <li>🔥 Apache Spark, Databricks</li>
              <li>❄️ Snowflake, BigQuery, Redshift</li>
              <li>🔄 Apache Airflow, dbt, Prefect</li>
              <li>📡 Apache Kafka, Kinesis, Pub/Sub</li>
              <li>🗄️ SQL (PostgreSQL, MySQL, SQL Server)</li>
              <li>☁️ AWS Glue, Azure Data Factory, GCP Dataflow</li>
              <li>📊 Power BI, Tableau, Looker integration</li>
            </ul>
          </div>
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-sm">
            <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">Common Tasks We Help With</h2>
            <ul className="space-y-3 text-slate-600 dark:text-slate-300">
              <li>• ETL/ELT pipeline development & debugging</li>
              <li>• Spark job optimization & memory tuning</li>
              <li>• Data warehouse design & modeling</li>
              <li>• Real-time streaming data pipelines</li>
              <li>• Airflow DAG creation & troubleshooting</li>
              <li>• SQL query optimization & performance</li>
              <li>• Data quality checks & testing</li>
              <li>• Cloud data platform migration</li>
            </ul>
          </div>
        </div>

        {/* Data Engineering Landscape */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-sm mb-10">
          <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">The Growing Demand for Data Engineers in India</h2>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
            Data engineering is a growing IT role, with many companies building or rebuilding their data platforms. From batch ETL pipelines to real-time streaming architectures, data engineers are expected to manage increasingly complex data ecosystems spanning Spark, Kafka, Snowflake, dbt, Airflow, and cloud-native data services.
          </p>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
            Our data engineering job support helps professionals navigate this complexity with confidence. Whether you are building your first Spark pipeline, optimizing Snowflake queries, or troubleshooting Airflow DAG failures, our experts provide real-time, hands-on guidance tailored to your specific work environment.
          </p>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-sm mb-10">
          <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">Data Pipeline Problems We Help You Solve</h2>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
            In data engineer job support, most calls start with a failed run, a slow job or numbers that do not match. Some of the issues we see often:
          </p>
          <ul className="space-y-3 text-slate-600 dark:text-slate-300 mb-4">
            <li>• Spark jobs failing with OutOfMemoryError, "Container killed by YARN for exceeding memory limits" or lost executors, often caused by data skew on a join key.</li>
            <li>• One or two Spark tasks running far longer than the rest, and fixing it with salting, broadcast joins or adaptive query execution.</li>
            <li>• Too many small files in S3 or ADLS slowing every read, and choosing a compaction and partitioning approach.</li>
            <li>• Airflow tasks stuck in queued, DAGs not showing up because of import errors, or sensors holding worker slots for hours.</li>
            <li>• dbt incremental models creating duplicates because the unique_key or the is_incremental filter is wrong.</li>
            <li>• Snowflake queries spilling to remote storage, warehouses sized wrong for the workload, and credit usage creeping up.</li>
            <li>• Kafka consumer lag that keeps growing, frequent rebalances, or schema registry compatibility errors after a producer change.</li>
            <li>• Delta Lake ConcurrentAppendException when two jobs MERGE into the same table at once.</li>
          </ul>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
            Many data issues are not errors at all. The job succeeds, but row counts drift or a dashboard shows numbers the business does not trust. We help you trace the data back through each step, add checks such as dbt tests or row-count assertions, and explain the fix to your team.
          </p>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-sm mb-10">
          <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">A Typical Data Engineering Session</h2>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
            A common scenario: a nightly PySpark job that used to take 40 minutes now runs for hours and sometimes fails on memory.
          </p>
          <ul className="space-y-3 text-slate-600 dark:text-slate-300 mb-4">
            <li>1. You share the job, the failure message and roughly how the input data has changed.</li>
            <li>2. On a screen share, you open the Spark UI together. You look at the stage that runs longest and compare task durations and shuffle read sizes.</li>
            <li>3. A few tasks are reading far more data than others. You check the join key and find most rows share a handful of values, which is skew.</li>
            <li>4. You try a fix in a dev run: broadcasting the smaller table, or salting the key if both sides are large.</li>
            <li>5. You compare the new run in the Spark UI and confirm the stage time drops and the memory errors stop.</li>
            <li>6. The engineer explains how to spot skew early, so you can mention it in your design review rather than after an incident.</li>
          </ul>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
            Much of this is Python work. If your role is more about Python services and scripts than pipelines, <Link to="/python-job-support" className="text-primary-700 dark:text-primary-400 underline underline-offset-2">Python job support</Link> may suit you better. Working mainly on Azure Data Factory, Databricks or Synapse? See <Link to="/azure-data-engineer-job-support" className="text-primary-700 dark:text-primary-400 underline underline-offset-2">Azure data engineer job support</Link>.
          </p>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
            To prepare, bring the job or DAG name, the full error and stack trace, the cluster or warehouse size, and a rough idea of data volumes before and after the problem started. If the issue is wrong numbers rather than a failure, bring one or two example records where the output is known to be wrong. That gives you something concrete to trace through the pipeline together.
          </p>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-sm mb-10">
          <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">Support for IST, US and UK Schedules</h2>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
            Data pipelines usually run at night, and failures show up when the business starts its day. If your users are in the US, that can mean a broken dashboard at their 8 am, which is evening in India. If your users are in the UK, their morning starts in the early afternoon in India, so failures need fixing before then.
          </p>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
            You can book data engineering sessions in Indian daytime hours, in the UK overlap during the Indian afternoon, or in the US overlap late in the Indian evening. Many people book a regular slot just after their nightly loads finish, so they can review failures with an engineer before stand-up.
          </p>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
            For larger work, such as moving from on-premises Hadoop to Databricks or redesigning a warehouse model, regular sessions across a few weeks work better than one long call. Tell us what you are building and your deadline, and we will suggest a plan. Contact us for current pricing.
          </p>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-sm mb-10">
          <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">Who This Is For</h2>
          <ul className="space-y-3 text-slate-600 dark:text-slate-300 mb-4">
            <li>• SQL developers and ETL developers moving from tools like Informatica or SSIS to Spark, dbt and cloud warehouses.</li>
            <li>• Data analysts who have been asked to own pipelines, not just reports.</li>
            <li>• Engineers who joined a team using Databricks, Snowflake or Airflow for the first time.</li>
            <li>• People building fundamentals through <Link to="/data-engineering-training" className="text-primary-700 dark:text-primary-400 underline underline-offset-2">data engineering training</Link> or revising with our <Link to="/blog/data-engineer-interview-questions" className="text-primary-700 dark:text-primary-400 underline underline-offset-2">data engineer interview questions</Link>.</li>
          </ul>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
            You run the code and queries in your own environment. Data stays on your screen, and we never ask for database passwords or cloud keys. If you need to share an example, a few masked rows are usually enough.
          </p>
        </div>

        <FAQSection faqs={[
          { question: 'What data engineering tools do you support?', answer: 'We provide support for all major data engineering tools including Apache Spark, Apache Kafka, Apache Airflow, Snowflake, dbt, AWS Glue, Azure Data Factory, Google BigQuery, Databricks, Delta Lake, Apache Flink, and traditional SQL databases. Our experts have production experience with modern lakehouse architectures and real-time data platforms.' },
          { question: 'Can you help with data pipeline debugging and optimization?', answer: 'Yes, pipeline debugging and performance optimization are our core strengths. We help with Spark job tuning, Airflow DAG troubleshooting, query optimization in Snowflake and BigQuery, handling data skew, memory management, and partition strategies that make pipelines faster and cheaper to run.' },
          { question: 'Do you support data engineers working with cloud platforms?', answer: 'Absolutely. We cover data engineering on all three major cloud platforms — AWS (Glue, Redshift, EMR, S3, Kinesis), Azure (Data Factory, Synapse, ADLS, Event Hubs), and GCP (BigQuery, Dataflow, Dataproc, Pub/Sub). Many of our clients work in multi-cloud environments.' },
          { question: 'Is support available for SQL and database design?', answer: 'Yes, we provide comprehensive SQL support including query writing, optimization, database schema design, indexing strategies, stored procedures, and migration between database systems. We cover PostgreSQL, MySQL, SQL Server, Oracle, and NoSQL databases like MongoDB and Cassandra.' },
          { question: 'Can I get support for data quality and testing?', answer: 'Yes, we help implement data quality frameworks using tools like Great Expectations, dbt tests, and custom validation logic. We also help with data lineage tracking, data catalog setup, and building robust testing strategies for your data pipelines.' },
          { question: 'How quickly can I get connected to a data engineering expert?', answer: 'For urgent issues, we try to connect you with an available engineer as soon as possible. For scheduled support, you can book regular sessions at your preferred time. We match you with an expert who has experience with your specific tools and cloud platform.' },
        ]} />

        {/* Related Services — Internal Linking */}
        <div className="mb-10">
          <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-4">Explore More Services</h2>
          <div className="flex flex-wrap gap-3">
            <Link to="/ai-ml-job-support" className="px-4 py-2 bg-white dark:bg-slate-800 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-primary-500 transition-colors">AI/ML Support</Link>
            <Link to="/cloud-job-support" className="px-4 py-2 bg-white dark:bg-slate-800 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-primary-500 transition-colors">Cloud Support</Link>
            <Link to="/full-stack-job-support" className="px-4 py-2 bg-white dark:bg-slate-800 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-primary-500 transition-colors">Full Stack Support</Link>
            <Link to="/certification-guidance" className="px-4 py-2 bg-white dark:bg-slate-800 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-primary-500 transition-colors">Certification Guidance</Link>
            <Link to="/certification-support" className="px-4 py-2 bg-white dark:bg-slate-800 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-primary-500 transition-colors">Certification Support</Link>
            <Link to="/interview-preparation" className="px-4 py-2 bg-white dark:bg-slate-800 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-primary-500 transition-colors">Interview Prep</Link>
            <Link to="/python-job-support" className="px-4 py-2 bg-white dark:bg-slate-800 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-primary-500 transition-colors">Python Job Support</Link>
            <Link to="/data-engineering-training" className="px-4 py-2 bg-white dark:bg-slate-800 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-primary-500 transition-colors">Data Engineering Training</Link>
          </div>
        </div>

        <EthicsNote />
        <QuoteForm />
      </section>
    </>
  );
};

export default DataEngineerJobSupportPage;
