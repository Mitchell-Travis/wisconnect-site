"""Test hosted transactional messages without contacting an email provider."""
import json
import os
import unittest
from email.message import EmailMessage
from types import SimpleNamespace
from unittest.mock import patch

from .app import mail, newsletter, transactional, contact


class HostedMail(unittest.TestCase):
    def setUp(self):
        self.origin = "https://wisconnect.coop"
        env = dict(WISCONNECT_MAIL_MODE="resend", WISCONNECT_SMTP_HOST="smtp.resend.com",
                   WISCONNECT_SMTP_PASSWORD="re_test_only", WISCONNECT_MAIL_FROM="WisConnect <sender@example.test>",
                   WISCONNECT_MAIL_TEST_RECIPIENT="")
        self.enterContext(patch.dict(os.environ, env))
        for module in (mail, newsletter, transactional):
            self.enterContext(patch.object(module, "ORIGIN", self.origin))
        for module in (mail, newsletter, contact):
            self.enterContext(patch.object(module, "HOSTED", True))
        self.transport = self.enterContext(patch.object(mail.http.client, "HTTPSConnection"))
        self.http = self.transport.return_value
        response = self.http.getresponse.return_value
        response.status = 200
        response.read.return_value = b'{"id":"sent"}'
        self.msg = EmailMessage()
        self.msg["To"] = "visitor@example.test"
        self.msg["Subject"] = "Test"
        self.msg.set_content("Test message")

    def test_confirmation(self):
        for _ in range(2):
            newsletter.send_confirmation("visitor@example.test", "test-confirm", "test-unsubscribe")
        calls = self.http.request.call_args_list
        self.assertEqual(len(calls), 2)
        self.assertEqual(calls[0], calls[1])
        self.assertEqual(self.transport.call_args.args, ("api.resend.com",))
        self.assertTrue(self.transport.call_args.kwargs["context"].check_hostname)
        args, kwargs = calls[0]
        self.assertEqual(args[:2], ("POST", "/emails"))
        self.assertEqual(kwargs["headers"]["Authorization"], "Bearer re_test_only")
        self.assertEqual(len(kwargs["headers"]["Idempotency-Key"]), 64)
        data = json.loads(args[2])
        self.assertEqual(data["to"], ["visitor@example.test"])
        for part in ("text", "html"):
            self.assertIn(self.origin + "/newsletter/#confirm=test-confirm", data[part])
            self.assertIn(self.origin + "/newsletter/#unsubscribe=test-unsubscribe", data[part])
            self.assertNotIn("re_test_only", data[part])

    def test_sign_in_code(self):
        self.msg.replace_header("Subject", "Your WisConnect sign-in code")
        self.msg.set_content("Synthetic sign-in code: 012345. Expires in 10 minutes.")
        transactional.sign_in_code_email(self.msg, "012345")
        mail.send_message(self.msg)
        payload = json.loads(self.http.request.call_args.args[2])
        self.assertIn("012345", payload["text"])
        self.assertIn("012345", payload["html"])
        self.assertNotIn("012345", payload["subject"])
        self.assertIn('lang="en"', payload["html"])
        self.assertIn("10 minutes", payload["html"])
        self.assertIn(self.origin + "/contact/", payload["html"])
        self.assertNotIn("http://", payload["html"])
        self.assertNotIn("?code=", payload["html"])

    def test_rejection_and_redirect(self):
        for code in (301, 401, 422, 429, 500):
            self.http.getresponse.return_value.status = code
            with self.assertRaises(OSError):
                mail.send_message(self.msg)
        self.assertEqual(self.http.request.call_count, 5)
        self.assertEqual(self.http.close.call_count, 5)

    def test_preview_isolation(self):
        with patch.object(mail, "ORIGIN", "https://staging.example.test"):
            with self.assertRaises(ValueError):
                mail.send_message(self.msg)
            with patch.dict(os.environ, WISCONNECT_MAIL_TEST_RECIPIENT="test@example.test"):
                with self.assertRaises(ValueError):
                    mail.send_message(self.msg)
                self.transport.assert_not_called()
                self.msg.replace_header("To", "test@example.test")
                mail.send_message(self.msg)
                self.assertEqual(json.loads(self.http.request.call_args.args[2])["to"], ["test@example.test"])
        with patch.dict(os.environ, WISCONNECT_MAIL_TEST_RECIPIENT="test@example.test"):
            with self.assertRaises(ValueError):
                mail.validate_mail_config()

    def test_dashboard_only(self):
        from unittest.mock import MagicMock
        row = SimpleNamespace(email_status="pending", email_mode="pending")
        db = MagicMock()
        db.scalar.return_value = row
        with patch.object(contact, "RECIPIENT", ""):
            contact.notify(db, 1)
            self.assertEqual(row.email_status, "dashboard")
            self.transport.assert_not_called()


if __name__ == "__main__":
    unittest.main()
