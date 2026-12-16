# SilverClick scam-check datasets

The message classifier accepts a labelled SMS dataset and optional additional datasets. It removes exact duplicate message text before splitting into train/test sets.

## Included files

- `spam.csv` — UCI SMS Spam Collection (real English SMS, mainly UK/Singapore).
- `indian_messages_synthetic.csv` — **author-written synthetic** Indian-context English/Hinglish scam and normal messages. These are not reports of genuine incidents.
- `synthetic_demo_messages.csv`, `legit_notices_train.csv`, `legit_service_messages.csv`, `everyday_normal_train.csv` — **synthetic** Hindi/Kannada/Tamil examples.
- `real_messages_TEMPLATE.csv` — blank-format example only; it is not automatically included in training.

## Add genuine messages

Create `real_messages.csv` in this folder using the columns `language,label,text`. Supported labels are `scam` and `normal`; supported language codes are `en`, `kn`, `ta`, and `hi`. Only add messages collected with permission. Remove personal names, phone numbers, OTPs, account numbers, addresses and private URL tokens. Follow `REAL_DATASET_GUIDE.md`.

Then run `python train_model.py` from `backend`. The training report shows the real user-contributed slice separately from synthetic slices. A random split is not a substitute for independent, source-separated and time-separated evaluation.

## Important limitation

The bundled model includes genuine English SMS spam examples, but it does not yet have a representative, independently labelled Indian real-world scam SMS benchmark. The OpenPhish feed checks extracted URLs against a public phishing indicator list; it does not validate the message sender or prove that a phone number is genuine. All results are screening signals, never a guarantee.
