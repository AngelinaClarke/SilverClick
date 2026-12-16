# Adding genuine Indian scam / normal messages

The model currently uses a real English SMS spam corpus plus clearly labelled synthetic Indian-context examples. Do not describe the synthetic rows as genuine incidents or use their evaluation scores as real-world accuracy.

To add independently collected, consented examples, create `data/real_messages.csv` with columns:

```csv
language,label,text
en,scam,An anonymised message text
kn,normal,An anonymised normal service message
```

Allowed labels are `scam` and `normal`; language codes are `en`, `kn`, `ta`, and `hi`. Remove names, phone numbers, account identifiers, OTPs, addresses, URLs containing personal tokens, and any other identifying details before saving. Do not include messages collected without permission. Keep a separate source/provenance record for each dataset and obtain independent review of labels.

Then run `python train_model.py`. The training report will show the user-contributed slice separately. A random train/test split is not a substitute for a time-separated, source-separated, independently labelled test set.
