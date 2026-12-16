import 'package:material_ui/material_ui.dart';

import 'backend.dart';

void main() {
  runApp(const HealTheDiApp());
}

/// Metro accent: cobalt (skill §3.6). Status colours are never themed.
const Color _cobalt = Color(0xFF0050EF);

ThemeData _theme(Brightness brightness) {
  final dark = brightness == Brightness.dark;
  return ThemeData(
    brightness: brightness,
    scaffoldBackgroundColor: dark ? Colors.black : Colors.white,
    colorScheme: ColorScheme.fromSeed(
      seedColor: _cobalt,
      brightness: brightness,
      primary: _cobalt,
      surface: dark ? Colors.black : Colors.white,
    ),
  );
}

class HealTheDiApp extends StatelessWidget {
  const HealTheDiApp({super.key, this.check = checkBackend});

  final Future<bool> Function() check;

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'HEAL THE D I',
      debugShowCheckedModeBanner: false,
      theme: _theme(Brightness.light),
      darkTheme: _theme(Brightness.dark),
      home: StartPage(check: check),
    );
  }
}

/// Placeholder start page: confirms the app can reach the backend. No features yet.
class StartPage extends StatefulWidget {
  const StartPage({super.key, required this.check});

  final Future<bool> Function() check;

  @override
  State<StartPage> createState() => _StartPageState();
}

class _StartPageState extends State<StartPage> {
  late Future<bool> _status;

  @override
  void initState() {
    super.initState();
    _status = widget.check();
  }

  @override
  Widget build(BuildContext context) {
    final fg = Theme.of(context).colorScheme.onSurface;
    return Scaffold(
      body: SafeArea(
        child: ListView(
          padding: const EdgeInsets.fromLTRB(24, 24, 24, 24),
          children: [
            Text(
              'HEAL THE D I',
              style: TextStyle(
                fontSize: 15,
                fontWeight: FontWeight.w600,
                letterSpacing: 1,
                color: fg,
              ),
            ),
            const SizedBox(height: 12),
            Text(
              'welcome',
              style: TextStyle(
                fontSize: 54,
                fontWeight: FontWeight.w300,
                color: fg,
              ),
            ),
            const SizedBox(height: 24),
            FutureBuilder<bool>(
              future: _status,
              builder: (context, snap) {
                final String text;
                if (snap.connectionState != ConnectionState.done) {
                  text = 'checking connection…';
                } else if (snap.data == true) {
                  text = 'connected to server';
                } else {
                  text = 'server not reachable';
                }
                return Text(
                  text,
                  style: TextStyle(fontSize: 18, color: fg.withValues(alpha: 0.6)),
                );
              },
            ),
            const SizedBox(height: 24),
            Text(
              'This app is being built. It is not for emergencies.',
              style: TextStyle(fontSize: 16, color: fg.withValues(alpha: 0.6)),
            ),
          ],
        ),
      ),
    );
  }
}
