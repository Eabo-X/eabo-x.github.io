---
title: "My Gradient-Descent Life: young researchers’ odds at the frontier have never been this close to their seniors’"
date: "2026-12-31"
category: "reflection"
layout: "essay"
summary: "Looking back, I changed direction three times, and what tripped me up at every stop was actually data."
draft: false
citationAliases:
  Smallville: https://arxiv.org/abs/2304.03442
  Jacobian Lens: https://transformer-circuits.pub/2026/workspace/index.html
---

I want to share my 2026. Everything moved fast this year. I watched AI grow, and I watched my own research interest turn again and again. It started with agents, the big thing at the start of the year. Then I got into post-training, because prompts alone couldn’t make agents behave differently from one another. Then pre-training, because post-training needs a really good base model to start from. And finally, after working my way through layers of architecture design, the clouds cleared and I landed on cleaning and organizing data.

Looking back, I changed direction three times, and what tripped me up at every stop was actually data.

I didn’t love my 2025 that much. I got an offer to study Economics at Cambridge, but I spent the whole first half of the year grinding for IELTS. Then I arrived in Cambridge in the second half and started paying for a choice I’d made blindly: I didn’t like economics the way I’d imagined I would.

In the early hours of the first day of 2026, I hand-built a transformer for the first time: a small 4-layer one, GPT-2 & LLaMA style, trained on TinyShakespeare. It actually printed a line of “human words” in my terminal, and I felt like I’d got hold of the secret of AI. (Back then I knew nothing about setting hyperparameters or running sweeps, or what infra to use. I wrote the whole model out of curiosity, going back and forth with AI one question at a time.)

But I didn’t expect to tie myself to AI this deeply in 2026, or to make pushing the upper limit of intelligence my only goal for the next few years.

<figure>
  <img src="/assets/posts/gradient-descent-2026/gradient-descent-2026.gif" width="1200" height="750" alt="My research path in 2026 descends a wireframe surface from agents through post-training and pre-training to data.">
</figure>

## First point: X = Mar. to Jun. Y = Agent

In February and March 2026, during Lent Term at Cambridge, I was still worrying about my first research internship. As an “outsider”, it was hard to find a way in, and almost every undergrad falls into the same loop: no GPUs, no research; no research, no lab; no lab, no GPUs. It’s even harder at a place as old as Cambridge, which really wants students to focus on their degree and really doesn’t want undergrads doing research too early. I scrolled social media every day, crossed my economics background + AI + Agent (the hot direction at the start of the year), and looked for groups and advisors that might fit. After more than a month of waiting and feeling low, I found an AI4Game Theory project just before the spring break.

Looking back, the project was pretty scrappy. The original goal was to make models better at a broad range of game problems, and to do that by generating data (we called it data augmentation at the time). But after surveying the field, I realized there wasn’t really a well-defined problem. What counts as good data here? And how should we generate it?

For the first question, my definition was that the data should make decisions enough like a human does. One thing was obvious: in the GPT-5.4 era, models were still very rational, while human decisions are scattered between rational and partly irrational with no clear pattern (no clear pattern, because there’s just too little decision data to get hold of).

For the second question, MiroFish inspired me to build an environment where agents interact and make decisions, playing real games to produce data. Given my definition of good data, the next thing to work out was how to give the model’s outputs a personality. Should I do it like Stanford’s Smallville, keep an identity profile for every agent, and have it read that profile before every generation?

Sadly, it worked really badly. Models back then probably just couldn’t hold on to the traits and decision biases in a personality prompt through a whole experiment. The fix in the end was to set thresholds on metrics from classic game theory experiments and use them to filter the generated data. Concretely, that meant fitting cumulative prospect theory (CPT) to the generated decisions and comparing them with data from real human experiments. Looking at it now, that was the first data filter I ever wrote. I just didn’t realize it at the time.

This gave me my first gradient update: I wanted a more controllable way to change what a model outputs. So I started looking at fine-tuning and post-training.

## Second point: X = Jun. to Sep. Y = post-train

My second research project was at Tsinghua, working on post-training algorithms. Before I got there, I had basically no concept of training, and no idea how post-training algorithms worked or how to implement them. But after all those deep conversations with AI at the start of the year, I was confident I could grow fast in that environment.

The first things I worked on were actually in interpretability (probably because I didn’t understand training that well yet). The first report I read was on the Jacobian Lens, which Anthropic had just released in July: a tool for explaining what changes between layers inside LLMs. My first attempt was to use it to untangle the different roles SFT and GRPO play in post-training. There was already plenty of work explaining, at the output level, what SFT, GRPO and RL/distillation algorithms more broadly are doing. But I was still very curious about what they change in representation space, in that so-called latent space between the layers. Before I got to an explanation, though, I found I couldn’t post-train math on the Qwen3 base models. (Gossip said this generation had overfitted a bit on math, which left the RL signal very weak.)

By August I was shifting towards explaining the different roles SFT and GRPO play in post-training, and that led me to a really important topic: generalization on OOD tasks. I still remember the two foundational papers in this direction: Yang Yue’s Does Reinforcement Learning Really Incentivize Reasoning Capacity in LLMs Beyond the Base Model? and Tianzhe Chu’s SFT Memorizes, RL Generalizes.

One afternoon I tried SFT on Long-CoT data, and was surprised to find that multi-epoch SFT was far ahead of GRPO, and far ahead on nearby OOD tasks too. And on a game I’d designed myself with a shortcut in it, SFT gave the model better generalization, while GRPO led it straight into the shortcut trap. To be more precise, this advantage only shows up within a limited stretch of training: GRPO leads when SFT is undertrained, SFT overtakes once it’s trained enough, and the advantage fades again if you keep going. I thought I’d discovered something incredible, and was too excited to sleep for days.

But when it came to explaining why, I had nowhere to start. For one thing, SFT naturally has more off-policy signal than GRPO. For another, even switching to distillation didn’t beat multi-epoch SFT. In the end I reluctantly put it down to a difference in generation: SFT makes more attempts at revising its answers.

What I completely failed to notice was that the Long-CoT data I’d used was really low quality, full of pointless repetition. Only when I went back to check two months later did I realize that all it had given SFT was an inefficient kind of test-time scaling.

After the ICLR submission in September, I had one strong feeling: with post-training, how far you can improve is always capped by the base model. So I got ready to move into pre-training.

## Third point: X = Oct. to Nov. Y = pre-train

It’s hard to say whether pre-training or post-training is more fundamental, or which one matters more, so I can’t really say whether this turn counts as gradient descent. But as a researcher, you still need to understand how each part works. From October I went back through CS336 and, together with the nanoGPT project, got a deeper understanding of LLM architecture and pre-training.

I feel like architecture is the first stop for most people who get interested in pre-training. It was for me too. I first tried a round of structural changes to attention, residuals and optimizers, but nothing really took off. Then I started from the nanochat architecture and ran a set of IsoFLOP scaling law experiments, but it still felt like going down a well-worn path.

I have to admit, October to November was the hottest stretch of model releases in the second half of the year. From the end of September, Gemini went on a spree with its “periodic table” models. Inkling 2 Mini, a loop-transformer, got the whole internet talking about loop structures. GLM-5.4 and MiMiMo kept raising the temperature. Everyone was racing to put out new architecture designs, folding attn-res and hyper connections into the loop.

During that time I had one very clear feeling: I couldn’t sit down and do research like a researcher any more. New information hit me every day until I was dizzy. There were too many new results and designs to take in, and my brain felt overloaded. I kept thinking: one burst of loop models put everyone’s understanding back at the same starting line, and the advantage you get from accumulated experience is tiny next to a paradigm shift like that. If the paradigm shifts again within half a year, am I going to keep being a hot-spot seeker?

After thinking that over, I stopped chasing architecture trends so hard. Around then I saw Jiaxuan’s tweet: architecture + optimizer + data need to be co-designed. Almost at the same time, I found that some of my earlier results were wrong because I’d been careless about data. A friend in my group was running loop-transformer experiments, and carelessness with the dataset wiped out nearly two weeks of results there too. So I changed direction for the third time this year.

## Fourth point: X = Nov. to Dec. Y = data

I finally felt like I’d reached a field that’s still fairly open from a research point of view (maybe because it’s so hard to come up with anything new that works). It was also my first time building a codebase that’s OK by engineering standards. My main job at first was the data pipeline: from metadata to clean, filter, dedup, decontamination, cluster and data mix, I was responsible for the whole chain. I forked NeMo Curator and built from there, and for the first time thought seriously about the idle gaps between CPU and GPU, GPU utilization, redundant data reads/writes, and even whether to rewrite the CPU programs in another language to speed them up.

I’ve also been thinking about where the current pipeline is flawed or inefficient. Take filter accuracy (heuristic and model-based both seem not great, so right now I cross the two to cut down on misjudgments). Or how to dedup repetition inside a document (too much dedup actually hurts generalization, and accuracy drops on more real-world tasks). Data mix feels like a dead knot: the small-big mismatch keeps the cost of this part high. Synthetic data may be even worse. Nobody knows how to synthesize it with the least damage to the model (and you can’t only look at the BPB gains, because data with an overly uniform format, like QA, ends up forming memorization structures).

What really showed me how hard this is was one of our 8B hero runs. The loss spiked badly and didn’t get back to its original trajectory for a long time. We tried QK-Norm and QK-Clip. Neither fixed it, and we were never able to rule out data as a cause. Debugging from the data side, I found two blind spots of mine: I hadn’t thought to trace back to before the spike, and I didn’t know which data features lead to which symptoms. Later I collected similar cases from public reports into a Debug Book (being refined, public in early January), hoping it’ll make the next search a bit faster.

The luckiest thing at the end of the year was reading Junfeng’s [How Learning Is Possible, and How It Is Designed](#reference-junfeng). Its discussion of the latent structure behind how data is organized was very close to what I’d been thinking about. It also pushed me to keep going: how do we use data efficiently enough to reach the intelligence our existing data should already be able to produce? I wrote these thoughts up as a blog (being refined, public in early January). In one sentence: we haven’t run out of data, we just don’t know how to use it yet. Have a read, and if you’re thinking along similar lines, DM me.

## Closing

I want to write a bit about how it feels to be young in this era and this field.

On social media, headcount at the big labs is shrinking, the talent war is cooling down, and most of the people coming in later are worrying about whether they can still catch the LLM wave, or wishing they’d been born two years earlier. There’s really no need. This is still the best time in modern history. AI is still an experimental science at heart, and the field is a mystery to everyone. For young people especially, this is when the gap between your odds and your seniors’ odds of a breakthrough on frontier problems is at its smallest. Because AI is so hard to explain, the payoff from accumulated experience has hit its lowest point compared with other eras and other disciplines (I’m pretty sure this is the global minimum).

The difficulties are real, of course. I went through that month-plus with no GPUs and no way in myself. But most of the time, anxiety is pointless. Among all the branches of LLM research, find one that you like and can keep making progress on, and your chances are still very good. (When you can’t hold on any more, tell yourself: this world favors dark horses. However many resources the big labs have, they have to relearn everything too when a new paradigm shows up.)

As for me, my exploration of data hasn’t converged yet. Looking forward to 2027!

## References

- [TinyShakespeare](https://github.com/karpathy/char-rnn/blob/master/data/tinyshakespeare/input.txt)
- [MiroFish](https://github.com/666ghj/MiroFish)
- [Generative Agents: Interactive Simulacra of Human Behavior](https://arxiv.org/abs/2304.03442)
- [Verbalizable Representations Form a Global Workspace in Language Models](https://transformer-circuits.pub/2026/workspace/index.html)
- [Does Reinforcement Learning Really Incentivize Reasoning Capacity in LLMs Beyond the Base Model?](https://arxiv.org/abs/2504.13837)
- [SFT Memorizes, RL Generalizes: A Comparative Study of Foundation Model Post-training](https://arxiv.org/abs/2501.17161)
- [CS336: Language Modeling from Scratch](https://stanford-cs336.github.io/)
- [nanoGPT](https://github.com/karpathy/nanoGPT)
- [nanochat](https://github.com/karpathy/nanochat)
- [NeMo Curator](https://github.com/NVIDIA-NeMo/Curator)
- <span class="reference-entry" tabindex="-1" id="reference-junfeng">Junfeng, <em>How Learning Is Possible, and How It Is Designed</em></span>
