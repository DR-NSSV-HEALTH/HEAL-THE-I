import 'dart:convert';

import 'package:http/http.dart' as http;

import 'config.dart';

/// Returns true when the backend's /api/health endpoint answers "ok".
/// Sends no patient data.
Future<bool> checkBackend({http.Client? client}) async {
  final c = client ?? http.Client();
  try {
    final res = await c
        .get(Uri.parse('$apiBaseUrl/api/health'))
        .timeout(const Duration(seconds: 10));
    if (res.statusCode != 200) return false;
    final body = jsonDecode(res.body);
    return body is Map && body['status'] == 'ok';
  } catch (_) {
    return false;
  } finally {
    if (client == null) c.close();
  }
}
