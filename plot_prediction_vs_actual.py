import matplotlib.pyplot as plt

def plot_prediction_vs_actual(y_true, y_pred, model_name):
    """
    Plots prediction vs actual values for a given model.

    Parameters:
    - y_true: array-like of true target values
    - y_pred: array-like of predicted target values
    - model_name: string, name of the model for title
    """
    plt.figure(figsize=(8, 6))
    plt.scatter(y_true, y_pred, alpha=0.6)
    plt.plot([min(y_true), max(y_true)], [min(y_true), max(y_true)], 'r--')  # Diagonal line
    plt.xlabel('Actual Values')
    plt.ylabel('Predicted Values')
    plt.title(f'Prediction vs Actual for {model_name}')
    plt.grid(True)
    plt.tight_layout()
    plt.show()

if __name__ == "__main__":
    # Example data for testing the plot function
    y_true = [3, 5, 7, 9, 11, 13, 15]
    y_pred = [2.8, 5.1, 6.9, 9.2, 10.8, 13.1, 14.9]
    plot_prediction_vs_actual(y_true, y_pred, 'Example Model')
