"""Train and evaluate the SilverClick scam-message model.

Usage: python train_model.py [path_to_spam_csv]   (default: ../data/spam.csv)

Data used (all in ../data):
  spam.csv                    UCI SMS Spam Collection (English, UK/SG, real messages)
  indian_messages_synthetic   author-written Indian-context English/Hinglish messages (SYNTHETIC)
  synthetic_demo_messages,    author-written Hindi/Kannada/Tamil messages (SYNTHETIC)
  legit_*, everyday_normal_*

Exact duplicates are removed BEFORE the train/test split so the same text cannot appear in both.
Results are reported per data slice; the Indian/Indic slices are synthetic, so treat them as optimistic.
"""
import os, sys
import pandas as pd, joblib
from sklearn.model_selection import train_test_split
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.naive_bayes import MultinomialNB
from sklearn.pipeline import make_pipeline, FeatureUnion
from sklearn.metrics import classification_report, confusion_matrix, accuracy_score, f1_score

here = os.path.dirname(os.path.abspath(__file__))
data_dir = os.path.join(here, "..", "data")
spam_path = sys.argv[1] if len(sys.argv) > 1 else os.path.join(data_dir, "spam.csv")


def load_spam(p):
    df = pd.read_csv(p, sep="\t", header=None, names=["label", "text"], encoding="latin-1")
    if not df["label"].isin(["ham", "spam"]).all():          # Kaggle format
        df = pd.read_csv(p, encoding="latin-1")[["v1", "v2"]]
        df.columns = ["label", "text"]
    df = df.dropna()
    df["y"] = (df["label"] == "spam").astype(int)
    df["slice"] = "sms_spam_en"
    return df[["text", "y", "slice"]]


def load_labelled(name, slice_name):
    p = os.path.join(data_dir, name)
    if not os.path.exists(p):
        return pd.DataFrame(columns=["text", "y", "slice"])
    df = pd.read_csv(p).dropna(subset=["text", "label"])
    df["y"] = (df["label"] == "scam").astype(int)
    df["slice"] = slice_name
    return df[["text", "y", "slice"]]


parts = [load_spam(spam_path),
         load_labelled("indian_messages_synthetic.csv", "indian_en_hinglish_synthetic"),
         load_labelled("synthetic_demo_messages.csv", "indic_synthetic"),
         load_labelled("legit_notices_train.csv", "indic_legit_synthetic"),
         load_labelled("legit_service_messages.csv", "indic_legit_synthetic"),
         load_labelled("everyday_normal_train.csv", "indic_legit_synthetic"),
         load_labelled("real_messages.csv", "indian_real_user_contributed")]
df = pd.concat(parts, ignore_index=True)
before = len(df)
df["text"] = df["text"].astype(str).str.strip()
df = df.drop_duplicates(subset="text").reset_index(drop=True)
print(f"Messages: {len(df)} (removed {before - len(df)} exact duplicates) | scam/spam: {int(df.y.sum())} | normal: {int((1 - df.y).sum())}")

strat = df["y"].astype(str) + "_" + df["slice"]
# A new real-data slice may initially be small. Fall back to class-level stratification
# rather than failing solely because a slice/label group has fewer than two rows.
if strat.value_counts().min() < 2:
    strat = df["y"].astype(str)
Xtr, Xte, ytr, yte, str_, ste = train_test_split(df.text, df.y, df.slice, test_size=0.2, stratify=strat, random_state=42)


def features():
    return FeatureUnion([
        ("word", TfidfVectorizer(ngram_range=(1, 2), sublinear_tf=True, min_df=1)),
        ("char", TfidfVectorizer(analyzer="char_wb", ngram_range=(2, 4), sublinear_tf=True, min_df=2)),
    ])


candidates = {
    "Logistic Regression": make_pipeline(features(), LogisticRegression(class_weight="balanced", max_iter=2000, C=5)),
    "Naive Bayes": make_pipeline(features(), MultinomialNB()),
}
best, best_f1, best_name, report = None, -1, "", []
for name, m in candidates.items():
    m.fit(Xtr, ytr)
    pred = m.predict(Xte)
    f1 = f1_score(yte, pred)
    report.append(f"=== {name} ===\nAccuracy: {accuracy_score(yte, pred):.3f}  F1 (scam): {f1:.3f}\n"
                  f"{classification_report(yte, pred, target_names=['normal', 'scam'])}\n"
                  f"Confusion matrix [[TN FP],[FN TP]]:\n{confusion_matrix(yte, pred)}\n")
    if f1 > best_f1:
        best, best_f1, best_name = m, f1, name

pred = best.predict(Xte)
lines = [f"=== Per-slice results for {best_name} (test split) ==="]
for s in sorted(set(ste)):
    mask = (ste == s).values
    yt, yp = yte.values[mask], pred[mask]
    legit = yt == 0
    fpr = (yp[legit] == 1).mean() if legit.any() else float("nan")
    rec = (yp[yt == 1] == 1).mean() if (yt == 1).any() else float("nan")
    lines.append(f"{s:32} n={mask.sum():4d}  scam recall={rec:.2f}  false-alarm rate on normal={fpr:.2f}")
report.append("\n".join(lines) + "\n")
note = ("NOTE: the Indian English/Hinglish and Indic slices are author-written synthetic messages, so their numbers are\n"
        "optimistic. Only the SMS Spam slice is real-world data (and it is English UK/Singapore SMS).\n"
        "Duplicates were removed before splitting. Scores are screening indicators, not calibrated probabilities.\n")
text = "\n".join(report) + f"\nSelected model: {best_name}\n\n{note}"
print(text)
joblib.dump(best, os.path.join(here, "model.pkl"))
open(os.path.join(here, "metrics.txt"), "w", encoding="utf8").write(text)
print("Saved model.pkl and metrics.txt")
