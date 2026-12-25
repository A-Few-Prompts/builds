# A Few Prompts builds

The code AI models wrote for the projects on [A Few Prompts](https://afewprompts.com/). Every model in a project got the same prompt.

**Voting in a blind test?** Play it on the website first. The folders here name the model behind each build.

| Project | Builds |
| --- | --- |
| [Who Built the Best Automated Conveyor Belt Factory? \| Claude vs GPT vs Gemini](project-8a4c7399/) | Claude Opus 5.6, GPT-6.3 Astra, Gemini 4 Neon |
| [Who Built the Best Procedural Creature Locomotion IK? \| Claude vs GPT vs Gemini](project-dae43418/) | Claude Opus 5.6, GPT-6.3 Astra, Gemini 4 Neon |
| [I Asked 3 AIs to Simulate Water. Which Looks Most Realistic?](project-81637a3d/) | Claude Opus 5.6, GPT-6.3 Astra, Gemini 4 Neon |
| [#1 One prompt, three oceans](one-prompt-three-oceans/) | Gemini 4 Neon, GPT-6.3 Astra, Claude Opus 5.6 |

## Run a build

Serve a build's folder with any static web server, then open the address it prints:

```sh
npx serve one-prompt-three-oceans/claude-opus-5-6
```

A `source` folder holds the code before bundling. Builds without one were written directly as a single page. This is experimental AI-generated code, published as the models left it and not maintained.

## License

[MIT](LICENSE) for the project code. Bundled libraries keep their own licenses, listed in [THIRD-PARTY.txt](THIRD-PARTY.txt).
