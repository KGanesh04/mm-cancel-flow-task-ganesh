'use client';

import { useEffect, useState } from 'react';

export default function CancelPage() {
  const [step, setStep] = useState(1);
  const [reason, setReason] = useState('');
  const [variant, setVariant] = useState<'A' | 'B' | null>(null);

  
  const presets = [
    "Too expensive",
    "Not using it enough",
    "Switching to competitor",
    "Bugs or technical issues",
    "Missing features",
    "Other",
  ];

  
  useEffect(() => {
    if (!variant) {
      const random = window.crypto.getRandomValues(new Uint32Array(1))[0];
      const pick = random % 2 === 0 ? 'A' : 'B';
      setVariant(pick);
    }
  }, [variant]);

  // send to API
  async function submitCancellation(
    variant: 'A' | 'B',
    reason: string,
    accepted_downsell: boolean
  ) {
    const res = await fetch('/api/cancel/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ variant, reason, accepted_downsell })
    });

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      alert('❌ Failed to save: ' + (data.error || 'unknown error'));
      return false;
    }

    return true;
  }

  return (
    <main className="max-w-xl mx-auto px-4 py-10">
      <h1 className="text-2xl font-bold mb-6">Cancel Subscription</h1>

      {/* Step 1 */}
      {step === 1 && (
        <div>
          <h2 className="text-lg font-medium mb-2">Why are you cancelling?</h2>

          <div className="grid gap-2 mb-4">
            {presets.map((label) => (
              <label key={label} className="flex items-center gap-2 border px-4 py-2 rounded-lg hover:bg-gray-50">
                <input
                  type="radio"
                  name="cancel-reason"
                  className="h-4 w-4"
                  checked={reason === label}
                  onChange={() => setReason(label)}
                />
                <span>{label}</span>
              </label>
            ))}
          </div>

          <textarea
            className="w-full border rounded-lg p-2 text-sm"
            rows={3}
            placeholder="Add more details (optional)"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
          />

          <div className="mt-6 text-right">
            <button
              onClick={() => setStep(2)}
              disabled={!reason}
              className="bg-black text-white px-4 py-2 rounded-lg disabled:opacity-50"
            >
              Continue
            </button>
          </div>
        </div>
      )}

      {/* Step 2 — Downsell Offer */}
      {step === 2 && variant && (
        <div>
          {variant === 'B' ? (
            <div>
              <h2 className="text-lg font-medium mb-2">Wait! Special Offer 🎁</h2>
              <p className="text-sm text-gray-600 mb-4">
                We'd love to keep you! How about <strong>$10 off</strong> your subscription?
              </p>

              <div className="space-x-4">
                <button
                  onClick={async () => {
                    const ok = await submitCancellation(variant, reason, true);
                    if (ok) setStep(4);
                  }}
                  className="bg-green-600 text-white px-4 py-2 rounded-lg"
                >
                  Accept Offer
                </button>
                <button
                  onClick={() => setStep(3)}
                  className="border border-gray-400 px-4 py-2 rounded-lg"
                >
                  No Thanks, Cancel Anyway
                </button>
              </div>
            </div>
          ) : (
            <div>
              <h2 className="text-lg font-medium mb-2">Continue to Cancel</h2>
              <p className="text-sm text-gray-500">No offer this time. Let's finish up.</p>

              <div className="mt-6 text-right">
                <button
                  onClick={() => setStep(3)}
                  className="bg-black text-white px-4 py-2 rounded-lg"
                >
                  Continue
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Step 3 — Confirm */}
      {step === 3 && (
        <div>
          <h2 className="text-lg font-medium mb-2">Are you sure?</h2>
          <p className="text-sm text-gray-600 mb-4">
            You’re about to cancel your subscription. This action can’t be undone.
          </p>

          <div className="space-x-4">
            <button
              onClick={async () => {
                if (!variant) return;
                const ok = await submitCancellation(variant, reason, false);
                if (ok) setStep(4);
              }}
              className="bg-red-600 text-white px-4 py-2 rounded-lg"
            >
              Confirm Cancel
            </button>
            <button
              onClick={() => setStep(1)}
              className="border border-gray-400 px-4 py-2 rounded-lg"
            >
              Go Back
            </button>
          </div>
        </div>
      )}

      {/* Step 4 — Done */}
      {step === 4 && (
        <div className="text-center">
          <h2 className="text-lg font-medium mb-2">All Done ✅</h2>
          <p className="text-sm text-gray-600 mb-4">
            Thank you! We’ve saved your response. You can close this page.
          </p>
          <a href="/" className="underline text-blue-600 text-sm">Back to homepage</a>
        </div>
      )}
    </main>
  );
}
// Note: This is a simplified example for demonstration purposes.
// In a real app, you would handle API errors more gracefully and ensure the user can't cancel multiple times.
// You might also want to add more robust validation and user feedback.
// Additionally, consider using a state management solution for better state handling across steps.
// Also, ensure to secure the API endpoint and handle sensitive data appropriately.
// This example assumes a simple cancellation flow without user authentication or session management.
// You would typically integrate this with your backend to handle the cancellation logic properly.
// Make sure to test the flow thoroughly, especially the A/B variant logic and API interactions.  