import type { RawModuleDef } from '../types.js';

export const M21: RawModuleDef = {
  title: 'Machine Learning with Python',
  description: 'Scikit-learn, feature engineering, model evaluation, and ML pipelines.',
  audienceLevel: 'ai_engineer',
  chapters: [
    {
      title: 'ML Foundations',
      lessons: [
        'What is Machine Learning',
        'Supervised vs Unsupervised Learning',
        'The ML Workflow: CRISP-DM',
        'Data Preparation for ML',
        'Feature Engineering Techniques',
        'Feature Scaling and Encoding',
        'Train-Test Split and Cross-Validation',
        'Bias-Variance Tradeoff',
      ],
    },
    {
      title: 'Scikit-learn',
      lessons: [
        'Scikit-learn API Design',
        'Linear Regression',
        'Logistic Regression',
        'Decision Trees and Random Forests',
        'Support Vector Machines',
        'K-Nearest Neighbors',
        'Clustering: K-Means and DBSCAN',
        'Dimensionality Reduction: PCA',
      ],
    },
    {
      title: 'Model Evaluation & Deployment',
      lessons: [
        'Classification Metrics: Accuracy, Precision, Recall, F1',
        'ROC Curves and AUC',
        'Regression Metrics: MSE, MAE, R²',
        'Hyperparameter Tuning with GridSearchCV',
        'Pipelines and ColumnTransformer',
        'Model Persistence with joblib',
        'Deploying ML Models as APIs',
        'MLflow for Experiment Tracking',
      ],
    },
  ],
};

export const M22: RawModuleDef = {
  title: 'Deep Learning & AI Engineering',
  description: 'Neural networks, PyTorch, TensorFlow, NLP, LLMs, and production AI systems.',
  audienceLevel: 'ai_engineer',
  chapters: [
    {
      title: 'Deep Learning Foundations',
      lessons: [
        'Neural Network Architecture',
        'Activation Functions and Loss Functions',
        'Backpropagation Explained',
        'Gradient Descent and Optimizers',
        'Overfitting, Dropout, and Regularization',
        'Batch Normalization',
        'GPU Computing with CUDA',
      ],
    },
    {
      title: 'PyTorch',
      lessons: [
        'PyTorch Tensors and Autograd',
        'Building Neural Networks with nn.Module',
        'Training Loops and DataLoaders',
        'CNNs for Image Classification',
        'RNNs and LSTMs for Sequences',
        'Transfer Learning with torchvision',
        'PyTorch Lightning Framework',
      ],
    },
    {
      title: 'TensorFlow & Keras',
      lessons: [
        'TensorFlow 2.x and Keras API',
        'Building Models with Sequential and Functional API',
        'Custom Training with tf.GradientTape',
        'TensorFlow Datasets',
        'TensorBoard for Visualization',
        'TensorFlow Serving for Deployment',
      ],
    },
    {
      title: 'NLP, LLMs & AI Engineering',
      lessons: [
        'Natural Language Processing Pipeline',
        'Text Preprocessing and Tokenization',
        'Word Embeddings: Word2Vec and GloVe',
        'Transformers Architecture',
        'Hugging Face Transformers Library',
        'Fine-Tuning Pre-trained Models',
        'LangChain for LLM Applications',
        'RAG: Retrieval-Augmented Generation',
        'Prompt Engineering Best Practices',
        'Building AI Agents with Python',
        'Vector Databases and Embeddings',
        'MLOps for AI Systems',
        'Ethics, Bias, and Responsible AI',
        'Capstone: End-to-End AI Engineer Project',
      ],
    },
  ],
};
