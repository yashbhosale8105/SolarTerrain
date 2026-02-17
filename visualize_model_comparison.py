import matplotlib.pyplot as plt
import numpy as np

# Model names
models = ['Random Forest', 'XGBoost', 'Gradient Boosting', 'SVR']

# Metrics for each model
r2_scores = [0.995, 0.996, 0.995, 0.878]
mae_scores = [0.21, 0.18, 0.16, 1.12]
rmse_scores = [0.37, 0.33, 0.37, 1.81]
mape_scores = [0.3, 0.2, 0.2, 1.4]

x = np.arange(len(models))  # label locations
width = 0.2  # width of the bars

fig, ax = plt.subplots(figsize=(12, 7))

# Plotting bars for each metric
rects1 = ax.bar(x - 1.5*width, r2_scores, width, label='R² Score')
rects2 = ax.bar(x - 0.5*width, mae_scores, width, label='MAE')
rects3 = ax.bar(x + 0.5*width, rmse_scores, width, label='RMSE')
rects4 = ax.bar(x + 1.5*width, mape_scores, width, label='MAPE (%)')

# Adding labels and title
ax.set_ylabel('Scores')
ax.set_title('Model Performance Comparison')
ax.set_xticks(x)
ax.set_xticklabels(models)
ax.legend()

# Adding value labels on bars
def add_labels(rects):
    for rect in rects:
        height = rect.get_height()
        ax.annotate(f'{height:.3f}',
                    xy=(rect.get_x() + rect.get_width() / 2, height),
                    xytext=(0, 3),  # 3 points vertical offset
                    textcoords="offset points",
                    ha='center', va='bottom')

add_labels(rects1)
add_labels(rects2)
add_labels(rects3)
add_labels(rects4)

plt.tight_layout()
plt.show()
