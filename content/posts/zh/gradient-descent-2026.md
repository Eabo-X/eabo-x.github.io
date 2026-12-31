---
title: "梯度下降的 2026：年轻人和前辈突破前沿的概率，从来没有这么接近"
summary: "回头看，方向换了三次，而每一站绊住我的，其实都是数据。"
draft: false
citationAliases:
  斯坦福小镇: https://arxiv.org/abs/2304.03442
---

这里，我想分享我的 2026。在这个飞速发展的一年里，我目击了 AI 的发展，也看着自己的 research interest 一次次转向。从年初大火的 agent，到因为无法靠提示词完成 agent 的分化而接触 post-train；再到因为 post-train 需要一个非常好的 base model 作为起点而接触 pre-train；最后拨云见日，穿过层层的框架设计，降落在 data 的清洗和组织上。

回头看，方向换了三次，而每一站绊住我的，其实都是数据。

我并没有那么喜欢我的 2025。虽然拿到了 Cambridge 经济学的 offer，但整个上半年都花在刷雅思上；下半年来到 Cambridge 之后，又开始为当初盲目的选择买单：我并不像想象中那样喜欢经济学。

2026 年的第一天凌晨，我第一次手搓了一个 GPT-2 & LLaMA style 的 4 层小 transformer，预训练语料选的是 TinyShakespeare。这个小 transformer 真的在 terminal 里输出了一句“人话”，我当时觉得自己掌握了 AI 的秘密。（虽然那时我对超参数怎么设、sweep 怎么做一无所知，也不知道 infra 应该用什么；整个 model 的代码，是抱着兴趣跟 AI 一问一答手搓出来的。）

但我没有想到，自己会在 2026 年如此深地绑定 AI，甚至把推动智能上限当成未来几年唯一的目标。

<figure>
  <img src="/assets/posts/gradient-descent-2026/gradient-descent-2026.gif" width="1200" height="750" alt="2026 年的研究轨迹沿网格曲面逐步下降，从 Agent 走向 post-train、pre-train 和 data。">
</figure>

## First point: X = Mar. to Jun. Y = Agent

2026 年 2–3 月，Cambridge 的 Lent Term，我还在为第一段科研实习发愁。作为一个“圈外人”，似乎很难找到入圈的途径，而且几乎所有本科生都会陷入同一个怪圈：没有卡就无法做研究，没有研究就无法进入实验室，进不了实验室就没有卡。尤其是在 Cambridge 这样一所古老的学府，学校很希望学生认真学专业课，也很不希望本科生过早参与研究。那段时间，我每天刷着社交媒体上的信息，把自己的经济学背景 + AI + Agent（年初大热的方向）交叉在一起，寻找可能的课题组和导师。经历了一个多月的等待和低谷期后，我在春假之前找到了一份 AI4Game Theory 的研究工作。

现在回头看，这份研究非常“草台班子”。项目最开始的目标是提升 model 在广泛的 Game 类问题上的能力，为此去做数据生成（当时叫做 data augmentation）。但做完这个领域的 survey 之后，我发现其实并没有一个 well-defined 的问题：在这个领域，什么样的数据称得上好数据？我们又该用什么方法去生成它？

对第一个问题，我当时给的定义是要足够像人一样去做决策。一个很明显的现象是，在 GPT-5.4 的时代，model 还是非常 rational 的，而人的决策是在 rational 和部分 irrational 之间无规则分布的（说它无规则，是因为能拿到的决策数据实在太少）。

针对第二个问题，我受到 MiroFish 的启发，想构建一个供 Agent 交互决策的环境，让它们在真实的 Game 问题下博弈产生数据。结合前面对好数据的定义，我接着要想的是如何让 model 的输出具有 personality：是不是应该像“斯坦福小镇”那样，给每个 agent 都维护一个 identity profile，每次生成都去读取里面的信息？

可惜效果非常差。可能当时的 model 都还做不到在整个实验过程中，稳定地保持 personality 提示词里描述的特征和决策偏向。最后的办法是，根据 Game Theory 经典实验里的一些指标设阈值，来过滤交互生成的数据。具体来说，是用累积前景理论（CPT）去拟合生成的决策，再和真人实验的数据对比。现在看，这是我写的第一个 data filter，只是当时没有意识到。

这次经历给我带来了第一次梯度更新：我希望用更可控的方式改变模型的输出。所以我开始关注微调和 post-train。

## Second point: X = Jun. to Sep. Y = post-train

我的第二段科研来到了清华，做后训练算法的研究。来到清华以前，我对训练其实毫无概念，也不清楚后训练算法的原理和实现。但是有了年初和 AI 深度对话的学习经历，我很有信心能在这个环境里迅速成长起来。

一开始我接触的其实是 interpretability 方向的一些工作（可能是当时对训练的理解尚浅）。阅读的第一篇相关的研究报告是 A\ 在 7 月刚发的 Jacobian Lens，一个用来解释 LLMs 在 layers 之间发生了什么变化的工具。我的第一个尝试，就是用 Jacobian Lens 去解开 SFT 和 GRPO 这两个算法在 post-train 里不同的分工和功效。虽然在输出层面已经有非常多的工作在解释 SFT、GRPO 以及更广泛的 RL/Distillation 算法在做什么，但我还是非常好奇它们在表征空间、在 layers 之间所谓的 latent space 里带来了什么变化。但比解释先来的是，我发现没有办法在 Qwen3 的 base model 上去后训练 maths 的题目。（Gossip said 这一代的 model 在数学任务上有点 overfitting，导致强化学习的信号非常微弱。）

到了 8 月，我逐渐把研究重心转移到解释 SFT 和 GRPO 在后训练中不同的作用，进而来到了一个非常重要的话题：OOD 任务上的泛化。至今仍然记得这个方向上两篇奠基性的工作，一篇是 Yang Yue 的 Does Reinforcement Learning Really Incentivize Reasoning Capacity in LLMs Beyond the Base Model?，另一篇是 Tianzhe Chu 的 SFT Memorizes, RL Generalizes。

有一天下午，我尝试用 Long-CoT 的数据去做 SFT，惊讶地发现 SFT 在 multi-epoch 上的表现要远超 GRPO，邻域的 OOD tasks 的得分也远超 GRPO。同时，在一个我自己设计的、带有 short-cut 的游戏上，SFT 让 model 有了更好的泛化能力，GRPO 则让 model 陷入了 short-cut 的陷阱。更准确地说，这个优势只出现在一段有限的训练区间里：训得不够时 GRPO 领先，训够了 SFT 反超，再继续训，优势又会变弱。我以为自己发现了什么不得了的东西，兴奋得好几天都没有睡着。

可到了分析原因的时候，却无从下手。一方面，SFT 本身天然比 GRPO 拥有更多 off-policy 的信号；另一方面，即便换成了 Distillation 的方法，依然没有超过 multi-epoch SFT 的训练结果。最后我无奈地把它归结为 generation 上的差异：SFT 有更多的修改尝试。

当时我压根儿没有意识到，自己用的 Long-CoT 数据质量非常低，充斥着很多很多无效的反复。2 个月后复查才发现，它给 SFT 带来的只不过是一种低效的 test-time scaling。

9 月 ICLR 投稿结束以后，我有一个很强烈的 feeling：做 post-train，提升的上限总是会被 base model 限制住。于是我准备着手投入 pre-train 的研究。

## Third point: X = Oct. to Nov. Y = pre-train

很难说 pre-train 和 post-train 哪个更本质、哪个效用更大，所以这次兴趣的转变算不算一次 gradient descent，我也说不准。但作为一个 researcher，深入理解各个部分的原理和组件还是非常有必要的。从 Oct. 开始，我重看了一遍 CS336，结合 nanoGPT 的项目，深入了自己对 LLMs 的架构和 pre-train 的理解。

感觉大部分人对 pre-train 感兴趣的第一站都会是架构。我也一样。我先试了一圈 attention、residual 和 optimizer 的结构改动，没有得到有效的结果；之后从 nanochat 的架构出发，做了一组 IsoFLOP 的 scaling law 实验。这组实验也给我上了一课：有几次我把 D/N 设得偏高，模型都偏小，U 型曲线的右半边一个点都没采到，最低点只能靠外推去猜。

不得不承认，Oct. to Nov. 是下半年模型迭代最火热的一段时期。Gemini 从 9 月底开始疯狂推出它的“元素周期表” model；Inkling 2 Mini 作为一个 loop-transformer 点燃了全网对 loop 结构的讨论；GLM-5.4 和 MiMiMo 持续抬高这个领域的研究热度。大家竞相推出各种各样的架构设计，把 attn-res、hyper connection 融合进 loop 的架构中。

那段时间我有一个非常清晰的感受：我已经没办法像一个 researcher 那样静下心来研究了。每天新的信息冲击得我晕头转向，要摄入的新结果、新设计实在太多，感觉大脑 overload 了。我当时在想，一次 loop 的爆发让所有人的理解都回到了同一个起点，积累带来的经验优势在这种范式转换面前微乎其微。如果在半年内模型架构的范式再一次发生转变，我难道还要继续当一个 hot-spot seeker 吗？

带着对一个 overheated 的研究方向的反思，我放慢了追随架构热点的脚步。也是在这个时候，我看到了嘉轩哥的 tw：architecture + optimizer + data 是需要 co-design 的。几乎同时，我发现自己之前的工作因为对 data 的疏忽，得到了一些错误的结果；组内的朋友做 loop-transformer 的实验，也因为数据集上的疏忽，近两周的工作结果全部作废。于是我做出了这一年第三次方向转变。

## Fourth point: X = Nov. to Dec. Y = data

终于感觉来到了一个从 research 的角度看还比较蓝海（也有可能是因为做不出有效创新）的领域，也是我第一次接触如何去搭建一个工程上 OK 的代码库。我一开始的主要任务是 data pipeline 的搭建：从 meta-data 开始，到 clean、filter、dedup、decontamination、cluster、data mix，整条链路我都在负责。从 NeMo Curator 的仓库 fork 出来开始搭，我第一次认真考虑 CPU 和 GPU 之间的等待空隙、GPU 的利用率、数据多余的 read/write，甚至 CPU 的程序要不要用另一种语言重写一遍来提速。

另一方面，我也在想当前 pipeline 的一些缺陷和低效的地方。比如 filter 的准确性（heuristic 和 model-based 貌似都不好，现在用两者交叉来降低误判）。比如 in-document 的重复该怎么 dedup（过度的 dedup 反而会让泛化性更差，在更 real-case 的任务里准确率也会下降）。data mix 似乎是一个死结，small-big mismatch 让这个部分的成本一直居高不下。synthetic 的问题可能更加严重，谁都不知道怎么合成，对 model 的损伤才最小（当然不能只盯着 BPB 的收益，因为像 QA 这样格式过度相近的数据，反而会形成记忆结构）。

真正让我意识到这件事有多难的，是我们一次 8B 的 hero run。loss 出现了严重的 spike，之后很长时间都回不到原来的轨迹。我们试了 QK-Norm 和 QK-Clip，都没有解决，也始终没法排除数据的原因。从数据侧 debug 的时候我才发现自己有两个盲区：没有意识到要往 spike 之前回溯，也不知道什么样的数据特征会引出什么样的现象。后来我把公开报告里类似的案例整理成了一本 Debug Book（refine 中，一月初公开），希望下次能查得快一点。

年底最幸运的一件事情就是读到了杨俊峰的[《学习何以可能，又何以被设计？》](#reference-junfeng)，里面对数据组织背后 latent 结构的讨论，和我之前思考的方向高度相似。这篇文章也推动我继续往下想：如何高效地利用数据，达到现有数据本该能诞生出的智能。这些思考写成了一篇 blog（refine 中，一月初公开）。一句话概括就是，数据没有用完，是我们还不会用。欢迎阅读，有类似想法的同行欢迎 dm 我。

## 尾声

这里我想写写，作为年轻人在这个时代、这个行业的感受。

从社交媒体上来看，大厂 hc 减少，抢人大赛热度下降，大部分后来者都在 worry 自己还能不能乘上大模型的东风，或者抱怨要是自己早出生 2 年就好了。其实大可不必，这依旧是现代历史以来最好的时代。AI 本质上还是实验科学，这个领域对所有人来说都是 mystery。尤其对年轻人来说，这是你和前辈们在突破前沿问题上概率差距最小的时代。由于 AI 的不可解释性，前人积累的经验，效益相较于其他时代、其他学科已经来到了一个最低点（我很确信这是 global minimum）。

困难当然是真的，没有卡、也没有入口的那一个多月，我自己也待过。但焦虑在大部分时候是没有意义的。在 LLM 的众多分支里，找到一个自己喜欢、又能够正向迭代的领域，你的机会仍然很大。（当自己坚持不住的时候，可以鼓励自己：这个世界的逻辑是 favor 黑马的。大厂有再多的资源，在新的范式面前也要重新学一遍。）

对我自己来说，data 上的探索还没有收敛。期待 2027！

## 参考资料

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
- <span class="reference-entry" tabindex="-1" id="reference-junfeng">杨俊峰，《学习何以可能，又何以被设计？》</span>
