import 'package:flutter_test/flutter_test.dart';
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';

import 'package:heal_the_di/backend.dart';
import 'package:heal_the_di/main.dart';

void main() {
  testWidgets('start page shows connected when backend is up', (tester) async {
    await tester.pumpWidget(HealTheDiApp(check: () async => true));
    await tester.pumpAndSettle();
    expect(find.text('HEAL THE D I'), findsOneWidget);
    expect(find.text('connected to server'), findsOneWidget);
  });

  testWidgets('start page shows not reachable when backend is down', (tester) async {
    await tester.pumpWidget(HealTheDiApp(check: () async => false));
    await tester.pumpAndSettle();
    expect(find.text('server not reachable'), findsOneWidget);
  });

  test('checkBackend reads status ok', () async {
    final ok = MockClient((_) async => http.Response('{"status":"ok"}', 200));
    final bad = MockClient((_) async => http.Response('nope', 500));
    expect(await checkBackend(client: ok), isTrue);
    expect(await checkBackend(client: bad), isFalse);
  });
}
