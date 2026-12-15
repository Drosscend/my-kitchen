# Result for expected business outcomes

An Action returns a `Result` when its caller can react to a business refusal, with discriminated error variants free of HTTP concerns. Infrastructure failures, invalid stored data and impossible states throw, so a refusal is never mistaken for a crash.
