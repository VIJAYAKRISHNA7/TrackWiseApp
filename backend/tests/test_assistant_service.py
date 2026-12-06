import asyncio
import email.message
import io
import unittest
import urllib.error
from unittest.mock import patch

from app.services.assistant_service import ProviderCallError, _post_json


class FakeResponse(io.BytesIO):
    status = 200

    def __enter__(self):
        return self

    def __exit__(self, exc_type, exc_value, traceback):
        self.close()


def service_unavailable():
    return urllib.error.HTTPError(
        "https://generativelanguage.googleapis.com",
        503,
        "Service Unavailable",
        email.message.Message(),
        None,
    )


class GeminiRetryTests(unittest.TestCase):
    def test_retries_gemini_connection_failure_and_returns_success(self):
        response = FakeResponse(b'{"ok": true}')
        with (
            patch(
                "app.services.assistant_service.urllib.request.urlopen",
                side_effect=[
                    urllib.error.URLError("temporary network failure"),
                    response,
                ],
            ) as urlopen,
            patch("app.services.assistant_service.time.sleep") as sleep,
        ):
            result = asyncio.run(_post_json("https://example.test", {}, {}, "gemini"))

        self.assertEqual(result, {"ok": True})
        self.assertEqual(urlopen.call_count, 2)
        sleep.assert_called_once_with(0.5)

    def test_retries_gemini_503_and_returns_success(self):
        response = FakeResponse(b'{"ok": true}')
        with (
            patch(
                "app.services.assistant_service.urllib.request.urlopen",
                side_effect=[service_unavailable(), response],
            ) as urlopen,
            patch("app.services.assistant_service.time.sleep") as sleep,
        ):
            result = asyncio.run(_post_json("https://example.test", {}, {}, "gemini"))

        self.assertEqual(result, {"ok": True})
        self.assertEqual(urlopen.call_count, 2)
        sleep.assert_called_once_with(0.5)

    def test_surfaces_gemini_503_after_bounded_retries(self):
        with (
            patch(
                "app.services.assistant_service.urllib.request.urlopen",
                side_effect=[service_unavailable(), service_unavailable(), service_unavailable()],
            ) as urlopen,
            patch("app.services.assistant_service.time.sleep") as sleep,
        ):
            with self.assertRaises(ProviderCallError) as raised:
                asyncio.run(_post_json("https://example.test", {}, {}, "gemini"))

        self.assertEqual(raised.exception.status_code, 503)
        self.assertTrue(raised.exception.retryable)
        self.assertEqual(urlopen.call_count, 3)
        self.assertEqual([call.args[0] for call in sleep.call_args_list], [0.5, 1.0])


if __name__ == "__main__":
    unittest.main()
