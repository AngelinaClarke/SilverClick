import rules

def codes(t): return [c for c, _ in rules.match_rules(t)]

def test_no_substring_false_positives():
    assert codes("Meet me for a coffee today, it was a wonderful trip") == []
    assert codes("The carefree kids are home today") == []

def test_real_patterns_still_match():
    assert "private" in codes("Please share your OTP now")
    assert "remote_access" in codes("Install AnyDesk to continue")
    assert "prize" in codes("Congratulations, you are the lottery winner")
    assert "fee" in codes("Pay the customs fee")

def test_indic_and_hinglish():
    assert "urgent" in codes("आपका खाता तुरंत बंद हो जाएगा")
    assert "urgent" in codes("Turant link par click karein")
