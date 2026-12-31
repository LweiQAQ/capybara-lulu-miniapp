<template>
  <view class="page home">
    <view class="hero">
      <image src="/static/lulu/index_background.png" mode="widthFix" />
    </view>
    <scroll-view scroll-x class="cats">
      <view class="catrow">
        <view v-for="c in categories" :key="c" class="cat" :class="{ active: cat === c }" @tap="cat = c">{{ c }}</view>
      </view>
    </scroll-view>
    <view class="actions"><button class="primary draw-btn" @tap="draw">
        <image class="dice" src="/static/lulu/dice.png" mode="aspectFit" />今日吃什么✨
      </button></view>
    <view class="stack">
      <view v-for="d in list" :key="d.id" class="card row" :class="{ off: !d.enable }">
        <DishArt :dish="d" />
        <view class="info">
          <view class="name">{{ d.name }}</view>
          <view class="muted">◷ {{ d.minutes }} 分钟</view>
          <view class="muted">{{ d.note }}</view>
          <view v-if="!d.enable" class="muted">已下架</view>
        </view>
        <view class="counter"><button class="soft" :disabled="!s.cart[d.id] || !d.enable" @tap="s.minus(d.id)">
            −</button><text>{{ s.cart[d.id] || 0 }}</text><button class="primary" :id="'add-' + d.id" :disabled="!d.enable"
            @tap="onAdd(d.id)">
            ＋
          </button></view>
      </view>
    </view>
    <view class="cart between" @tap="openCart">
      <view class="cart-info">
        <view class="basket" :class="animClass">
          <image class="basket-ico" src="/static/lulu/tab_order_selected.png" mode="aspectFit" /><text v-if="s.count"
            class="badge">{{ s.count }}</text>
        </view><text>已选 <text class="num">{{ s.count }}</text> 道菜</text><text class="caret">⌃</text>
      </view><button class="primary" :disabled="!s.count" @tap.stop="checkout = true">
        去下单
      </button>
    </view>

    <view v-if="cartOpen" class="drawer-mask" @tap.self="cartOpen = false">
      <view class="drawer">
        <view class="drawer-head">
          <view class="drawer-title">已选菜品</view>
          <text class="pill">共 {{ s.count }} 份</text>
        </view>
        <scroll-view scroll-y class="drawer-list">
          <view v-for="d in s.selected" :key="d.id" class="drawer-row">
            <DishArt :dish="d" :width="72" />
            <view class="info">
              <view class="name">{{ d.name }}</view>
              <view class="muted">◷ {{ d.minutes }} 分钟</view>
            </view>
            <view class="counter">
              <button class="soft" @tap="s.minus(d.id)">−</button>
              <text>{{ d.quantity }}</text>
              <button class="primary" :id="'add-drawer-' + d.id" @tap="onAdd(d.id, 'add-drawer')">＋</button>
            </view>
          </view>
          <view v-if="!s.count" class="empty">还没有选择菜品，去挑几道吧～</view>
        </scroll-view>
        <view class="drawer-foot">
          <button class="soft" :disabled="!s.count" @tap="s.clearCart()">
            清空
          </button>
          <button class="primary" :disabled="!s.count" @tap.stop="goCheckout">
            去下单（{{ s.count }}）
          </button>
        </view>
      </view>
    </view>
    <view v-if="lottery" class="overlay" @tap.self="lottery = false">
      <view class="card dialog">
        <view class="center">
          <LuluSprite v-bind="sprites.chef" :width="130" />
        </view>
        <view class="section">噜噜今天吃这个！</view>
        <DishArt v-if="lucky" :dish="lucky" :width="210" />
        <view v-if="lucky" class="name">{{ lucky.name }} · {{ lucky.minutes }}分钟</view>
        <view class="muted">{{ lucky?.note }}</view>
        <view class="actions"><button class="green" @tap="accept">加入清单</button><button class="primary"
            @tap="draw">再抽一个</button><button class="soft" @tap="lottery = false">取消</button></view>
      </view>
    </view>
    <view v-if="checkout" class="overlay" @tap.self="checkout = false">
      <view class="card dialog">
        <view class="section">给主厨留句话～</view>
        <view class="field">
          <textarea v-model="message" maxlength="80" placeholder="留言（选填，最多80字）" />
          <view class="muted">{{ message.length }}/80</view>
        </view>
        <view class="actions"><button class="primary" @tap="submit">提交订单</button><button class="soft"
            @tap="checkout = false">返回修改</button></view>
      </view>
    </view>
    <view v-for="f in flies" :key="f.key" class="fly" :style="{ left: f.x + 'px', top: f.y + 'px', transform: f.go ? 'translate(' + f.dx + 'px, 0)' : 'translate(0, 0)' }">
      <image class="fly-icon" src="/static/lulu/tab_cook_selected.png" mode="aspectFit"
        :style="{ transform: f.go ? 'translate(0, ' + f.dy + 'px) rotate(360deg) scale(0.5)' : 'translate(0, 0) rotate(0deg) scale(1)' }" />
    </view>
  </view>
</template>
<script setup lang="ts">
import { ref, computed, watch } from "vue";
import { onShow } from "@dcloudio/uni-app";
import { useAppStore, categories, type Dish } from "../../stores/app";
import { sprites } from "../../data/sprites";
import LuluSprite from "../../components/LuluSprite.vue";
import DishArt from "../../components/DishArt.vue";
const s = useAppStore(),
  cat = ref(categories[0]),
  lottery = ref(false),
  checkout = ref(false),
  message = ref(""),
  lucky = ref<Dish | null>(null);
const animClass = ref("");
const cartOpen = ref(false);
watch(
  () => s.count,
  (n, o) => {
    const prev = o ?? 0;
    if (!n) cartOpen.value = false;
    if (n === prev) return;
    const pair = n > prev ? ["bounce-a", "bounce-b"] : ["shrink-a", "shrink-b"];
    animClass.value = animClass.value === pair[0] ? pair[1] : pair[0];
  },
);
function openCart() {
  if (s.count) cartOpen.value = true;
}
function goCheckout() {
  cartOpen.value = false;
  checkout.value = true;
}
type Fly = { key: number; x: number; y: number; dx: number; dy: number; go: boolean };
const flies = ref<Fly[]>([]);
let flyKey = 0;
function flyToCart(selector: string) {
  uni
    .createSelectorQuery()
    .select(selector)
    .boundingClientRect()
    .select(".basket")
    .boundingClientRect()
    .exec((res: any[]) => {
      const start = res && res[0];
      const end = res && res[1];
      if (!start || !end) return;
      const sx = start.left + start.width / 2;
      const sy = start.top + start.height / 2;
      const ex = end.left + end.width / 2;
      const ey = end.top + end.height / 2;
      const key = ++flyKey;
      flies.value.push({ key, x: sx - 20, y: sy - 20, dx: ex - sx, dy: ey - sy, go: false });
      setTimeout(() => {
        const item = flies.value.find((v) => v.key === key);
        if (item) item.go = true;
      }, 20);
      setTimeout(() => {
        flies.value = flies.value.filter((v) => v.key !== key);
      }, 700);
    });
}
function onAdd(id: string, prefix = "add") {
  s.add(id);
  flyToCart("#" + prefix + "-" + id);
}
const list = computed(() => s.dishes.filter((d) => d.category === cat.value));
function draw() {
  const pool = s.dishes.filter((d) => d.enable);
  if (!pool.length) {
    uni.showModal({
      title: "提示",
      content: "还没有可以抽的菜，先让组长录入菜品",
      showCancel: false,
    });
    return;
  }
  lucky.value = pool[Math.floor(Math.random() * pool.length)];
  lottery.value = true;
}
function accept() {
  if (lucky.value) s.add(lucky.value.id);
  lottery.value = false;
}
async function submit() {
  if (!s.count) return;
  try {
    await s.submit(message.value);
  } catch (e) {
    return;
  }
  message.value = "";
  checkout.value = false;
  uni.switchTab({ url: "/pages/order/order" });
}

onShow(() => {
  if (!s.ensureReady()) return;
  s.loadDishes().catch(() => {});
});
</script>
<style scoped>
.home {
  padding-bottom: 120rpx;
}

.hero {
  width: calc(100% + 52rpx);
  margin: -149rpx -26rpx 0;
  overflow: hidden;
}

.hero image {
  display: block;
  width: 100%;
  margin-bottom: -40rpx;
}

.cats {
  width: auto;
  white-space: nowrap;
  margin: 26rpx -26rpx;
}

.catrow {
  display: inline-flex;
  gap: 14rpx;
  padding: 0 26rpx;
}

.cat {
  background: #f1e5d1;
  padding: 14rpx 26rpx;
  border-radius: 50rpx;
}

.active {
  background: #ff9d25;
  color: white;
}

.draw-btn {
  display: flex;
  align-items: center;
  justify-content: center;
}

.dice {
  width: 50rpx;
  height: 50rpx;
  margin-right: 10rpx;
}

.info {
  flex: 1;
  min-width: 0;
}

.name {
  font-size: 30rpx;
  font-weight: 800;
}

.counter {
  display: flex;
  align-items: center;
  gap: 8rpx;
}

.counter button {
  padding: 0;
  width: 42rpx;
  height: 42rpx;
  line-height: 42rpx;
}

.off {
  opacity: 0.5;
}

.cart {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  background: #fffdf7;
  padding: 16rpx 26rpx;
  box-shadow: 0 -4rpx 20rpx #eadbc4;
  z-index: 5;
}

.cart button {
  width: 200rpx;
}

.cart-info {
  display: flex;
  align-items: center;
}

.basket {
  position: relative;
  display: inline-flex;
  margin-right: 10rpx;
  transform-origin: center bottom;
}

.basket.bounce-a {
  animation: basket-duang-a 0.5s ease-out;
}

.basket.bounce-b {
  animation: basket-duang-b 0.5s ease-out;
}

@keyframes basket-duang-a {
  0% {
    transform: scale(1);
  }

  25% {
    transform: scale(1.28, 0.8);
  }

  45% {
    transform: scale(0.85, 1.15);
  }

  65% {
    transform: scale(1.12, 0.92);
  }

  82% {
    transform: scale(0.96, 1.04);
  }

  100% {
    transform: scale(1);
  }
}

@keyframes basket-duang-b {
  0% {
    transform: scale(1);
  }

  25% {
    transform: scale(1.28, 0.8);
  }

  45% {
    transform: scale(0.85, 1.15);
  }

  65% {
    transform: scale(1.12, 0.92);
  }

  82% {
    transform: scale(0.96, 1.04);
  }

  100% {
    transform: scale(1);
  }
}

.basket.shrink-a {
  animation: basket-shrink-a 0.45s ease-out;
}

.basket.shrink-b {
  animation: basket-shrink-b 0.45s ease-out;
}

@keyframes basket-shrink-a {
  0% {
    transform: scale(1) translateY(0);
  }

  30% {
    transform: scale(0.82, 0.88) translateY(6rpx);
  }

  60% {
    transform: scale(1.08, 1.02) translateY(-2rpx);
  }

  80% {
    transform: scale(0.97, 0.99) translateY(0);
  }

  100% {
    transform: scale(1) translateY(0);
  }
}

@keyframes basket-shrink-b {
  0% {
    transform: scale(1) translateY(0);
  }

  30% {
    transform: scale(0.82, 0.88) translateY(6rpx);
  }

  60% {
    transform: scale(1.08, 1.02) translateY(-2rpx);
  }

  80% {
    transform: scale(0.97, 0.99) translateY(0);
  }

  100% {
    transform: scale(1) translateY(0);
  }
}

.basket-ico {
  width: 100rpx;
  height: 100rpx;
}

.badge {
  position: absolute;
  top: -14rpx;
  right: -14rpx;
  min-width: 30rpx;
  height: 30rpx;
  line-height: 30rpx;
  padding: 0 6rpx;
  border-radius: 16rpx;
  background: #ff4d4f;
  color: #fff;
  font-size: 20rpx;
  text-align: center;
  box-sizing: border-box;
}

.num {
  color: #e68b19;
  font-weight: bold;
}

.center {
  display: flex;
  justify-content: center;
}

.dialog .actions {
  margin-top: 24rpx;
  margin-bottom: 10rpx;
}

.caret {
  margin-left: 8rpx;
  color: #c8a273;
  font-size: 24rpx;
}

.drawer-mask {
  position: fixed;
  top: 0;
  right: 0;
  bottom: 0;
  left: 0;
  background: rgba(55, 37, 22, 0.45);
  z-index: 60;
  display: flex;
  align-items: flex-end;
  animation: mask-in 0.2s ease-out;
}

.drawer {
  width: 100%;
  max-height: 74vh;
  background: #fffdf7;
  border-radius: 32rpx 32rpx 0 0;
  box-shadow: 0 -8rpx 30rpx rgba(139, 90, 34, 0.18);
  padding: 24rpx 26rpx calc(24rpx + env(safe-area-inset-bottom));
  display: flex;
  flex-direction: column;
  animation: drawer-up 0.3s cubic-bezier(0.22, 1, 0.36, 1);
}

.drawer-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-bottom: 16rpx;
  border-bottom: 1rpx solid #f0e3cd;
}

.drawer-title {
  font-size: 32rpx;
  font-weight: 800;
}

.drawer-list {
  flex: 1;
  max-height: 48vh;
  padding: 6rpx 0;
}

.drawer-row {
  display: flex;
  align-items: center;
  gap: 16rpx;
  padding: 14rpx 0;
  border-bottom: 1rpx dashed #f2e7d5;
}

.drawer-row:last-child {
  border-bottom: 0;
}

.drawer-row .counter button {
  padding: 0;
  width: 48rpx;
  height: 48rpx;
  line-height: 48rpx;
}

.drawer-row .counter text {
  min-width: 46rpx;
  text-align: center;
  font-weight: 700;
  color: #e68b19;
}

.drawer-foot {
  display: flex;
  gap: 14rpx;
  padding-top: 18rpx;
  border-top: 1rpx solid #f0e3cd;
}

.drawer-foot .primary {
  flex: 2;
}

.drawer-foot .soft {
  flex: 1;
}

.drawer-foot button {
  width: auto;
}

@keyframes mask-in {
  from {
    opacity: 0;
  }

  to {
    opacity: 1;
  }
}

@keyframes drawer-up {
  from {
    transform: translateY(100%);
  }

  to {
    transform: translateY(0);
  }
}
.fly {
  position: fixed;
  z-index: 70;
  width: 40px;
  height: 40px;
  pointer-events: none;
  transition: transform 0.6s linear;
}

.fly-icon {
  width: 40px;
  height: 40px;
  transition:
    transform 0.6s cubic-bezier(0.3, -0.6, 0.7, 1),
    opacity 0.55s ease-in;
}
</style>
