<template>
  <view v-if="s.role === 'admin'" class="page edit">
    <view class="hero">
      <LuluSprite v-bind="sprites.chef" :width="118" />
      <view class="hero-copy">
        <view class="title">{{ editing ? '编辑菜品' : '新增菜品' }}</view>
        <view class="sub">把这道拿手好菜加进噜噜的菜单吧～</view>
      </view>
    </view>

    <view class="card preview">
      <DishArt :dish="preview" :width="150" />
      <view class="preview-body">
        <view class="pname">{{ form.name.trim() || '菜名待填写' }}</view>
        <view class="preview-meta">
          <text class="pill">{{ form.category }}</text>
          <text class="muted">◷ 约 {{ Number(minutes) || 0 }} 分钟</text>
        </view>
        <view class="muted preview-note">{{ form.note.trim() || '还没有备注～' }}</view>
      </view>
    </view>

    <view class="card">
      <view class="section">基本信息</view>

      <view class="field">
        <view class="label">菜品名称</view>
        <input v-model="form.name" maxlength="40" placeholder="例如：番茄炒蛋" />
      </view>

      <view class="field">
        <view class="label">分类</view>
        <view class="chips">
          <view
            v-for="c in categories"
            :key="c"
            class="chip"
            :class="{ on: form.category === c }"
            @tap="form.category = c"
          >{{ c }}</view>
        </view>
      </view>

      <view class="field">
        <view class="label">预估时长<text class="unit">分钟</text></view>
        <view class="chips">
          <view
            v-for="m in minutePresets"
            :key="m"
            class="chip sm"
            :class="{ on: minutes === String(m) }"
            @tap="setMinutes(m)"
          >{{ m }}</view>
        </view>
        <input v-model="minutes" type="number" placeholder="也可以直接填个分钟数" />
      </view>
    </view>

    <view class="card">
      <view class="section">图标 / 图片</view>
      <view class="muted hint">没选图片时，用下面的图标来展示这道菜</view>

      <view class="icons">
        <view
          v-for="ic in iconKeys"
          :key="ic"
          class="icon-cell"
          :class="{ on: !form.image && form.icon === ic }"
          @tap="pickIcon(ic)"
        >
          <LuluSprite v-bind="sprites[ic]" :width="66" />
        </view>
      </view>

      <view class="field">
        <view class="label">菜品图片</view>
        <view class="photo">
          <image v-if="form.image" class="photo-img" :src="form.image" mode="aspectFill" @tap="choose" />
          <view v-else class="photo-add" @tap="choose">
            <text class="plus">＋</text>
            <text class="muted">选择本地图片</text>
          </view>
          <view v-if="form.image" class="photo-del" @tap="form.image = ''">×</view>
        </view>
      </view>
    </view>

    <view class="card">
      <view class="section">备注与设置</view>

      <view class="field">
        <view class="label">备注</view>
        <textarea v-model="form.note" maxlength="80" placeholder="口味、忌口、小提示…（选填）" />
        <view class="muted counter-note">{{ form.note.length }}/80</view>
      </view>

      <view class="between switch-row">
        <view class="switch-copy">
          <view class="label">上架售卖</view>
          <view class="muted">关闭后小程序里会暂时看不到这道菜</view>
        </view>
        <switch :checked="form.enable" color="#ff9d25" @change="form.enable = $event.detail.value" />
      </view>
    </view>

    <view class="foot">
      <button class="soft" @tap="back">取消</button>
      <button class="primary" @tap="save">{{ editing ? '保存修改' : '确认新增' }}</button>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import LuluSprite from '../../components/LuluSprite.vue'
import DishArt from '../../components/DishArt.vue'
import { sprites } from '../../data/sprites'
import { useAppStore, categories, type Dish } from '../../stores/app'

const s = useAppStore()
const editing = ref(false)
const minutes = ref('20')

const minutePresets = [10, 20, 30, 45, 60]
const iconKeys = ['dish', 'shrimp', 'soup', 'veg', 'rice', 'buns', 'drink'] as const

const form = reactive<Dish>({
  id: '',
  name: '',
  category: categories[0],
  minutes: 20,
  note: '',
  enable: true,
  image: '',
  icon: 'dish'
})

const preview = computed<Dish>(() => ({
  ...form,
  minutes: Number(minutes.value) || 0
}))

onLoad(async (q) => {
  if (s.role !== 'admin') {
    uni.switchTab({ url: '/pages/index/index' })
    return
  }
  if (!s.dishes.length) {
    try {
      await s.loadDishes()
    } catch (e) {
      // 请求层已提示
    }
  }
  const d = s.dishes.find((x) => x.id === q?.id)
  if (d) {
    Object.assign(form, d)
    minutes.value = String(d.minutes)
    editing.value = true
  }
})

function setMinutes(m: number) {
  minutes.value = String(m)
}

function pickIcon(ic: (typeof iconKeys)[number]) {
  form.icon = ic
}

function choose() {
  uni.chooseImage({
    count: 1,
    success: (r) => {
      uni.saveFile({
        tempFilePath: r.tempFilePaths[0],
        success: (f) => {
          form.image = f.savedFilePath
        },
        fail: () => uni.showToast({ title: '图片保存失败', icon: 'none' })
      })
    }
  })
}

async function save() {
  const n = Number(minutes.value)
  if (!form.name.trim() || !Number.isInteger(n) || n <= 0) {
    uni.showToast({ title: '请填写菜名和有效时长', icon: 'none' })
    return
  }
  try {
    await s.upsert({
      id: form.id,
      name: form.name.trim(),
      category: form.category,
      minutes: n,
      note: form.note,
      image: form.image,
      enable: form.enable,
      icon: form.icon
    })
  } catch (e) {
    return
  }
  back()
}

function back() {
  uni.navigateBack()
}
</script>

<style scoped>
.edit {
  padding-bottom: 200rpx;
}

.hero {
  display: flex;
  align-items: center;
  gap: 18rpx;
  padding: 24rpx;
  border-radius: 28rpx;
  background: linear-gradient(135deg, #ffeccc 0%, #ffd08a 100%);
  box-shadow: 0 6rpx 20rpx rgba(139, 90, 34, 0.12);
  margin-bottom: 22rpx;
}

.hero-copy {
  flex: 1;
  min-width: 0;
}

.card {
  margin-bottom: 22rpx;
}

.section {
  margin-top: 0;
  margin-bottom: 18rpx;
}

.label {
  font-size: 26rpx;
  font-weight: 600;
  color: #7a5c40;
}

.unit {
  font-size: 22rpx;
  color: #9b8065;
  margin-left: 8rpx;
}

.preview {
  display: flex;
  align-items: center;
  gap: 22rpx;
}

.preview-body {
  flex: 1;
  min-width: 0;
}

.pname {
  font-size: 34rpx;
  font-weight: 800;
}

.preview-meta {
  display: flex;
  align-items: center;
  gap: 16rpx;
  margin: 8rpx 0;
}

.preview-note {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.chips {
  display: flex;
  flex-wrap: wrap;
  gap: 14rpx;
}

.chip {
  padding: 12rpx 26rpx;
  border-radius: 999rpx;
  background: #f2e7d5;
  color: #75563b;
  font-size: 26rpx;
  line-height: 1.2;
  border: 2rpx solid transparent;
}

.chip.on {
  background: #ff9d25;
  color: #fff;
  font-weight: 700;
}

.chip.sm {
  padding: 10rpx 22rpx;
  font-size: 24rpx;
}

.hint {
  margin-bottom: 6rpx;
}

.icons {
  display: flex;
  flex-wrap: wrap;
  gap: 14rpx;
  margin: 14rpx 0 4rpx;
}

.icon-cell {
  width: 108rpx;
  height: 108rpx;
  border-radius: 20rpx;
  background: #fff7e8;
  border: 3rpx solid transparent;
  display: flex;
  align-items: center;
  justify-content: center;
}

.icon-cell.on {
  border-color: #ff9d25;
  background: #fff1d8;
}

.photo {
  position: relative;
  width: 180rpx;
  height: 180rpx;
  margin-top: 14rpx;
}

.photo-img {
  display: block;
  width: 100%;
  height: 100%;
  border-radius: 20rpx;
}

.photo-add {
  width: 100%;
  height: 100%;
  border-radius: 20rpx;
  background: #f8efdf;
  border: 2rpx dashed #dcbf95;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4rpx;
}

.plus {
  font-size: 52rpx;
  line-height: 1;
  color: #e0a75f;
}

.photo-del {
  position: absolute;
  top: -14rpx;
  right: -14rpx;
  width: 44rpx;
  height: 44rpx;
  border-radius: 50%;
  background: #ff6b6b;
  color: #fff;
  font-size: 30rpx;
  line-height: 44rpx;
  text-align: center;
}

.counter-note {
  text-align: right;
  margin-top: 6rpx;
}

.switch-row {
  margin-top: 6rpx;
  padding-top: 20rpx;
  border-top: 1rpx dashed #f0e3cd;
}

.switch-copy {
  flex: 1;
  min-width: 0;
  margin-right: 16rpx;
}

.foot {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  gap: 16rpx;
  padding: 18rpx 26rpx calc(18rpx + env(safe-area-inset-bottom));
  background: #fffdf7;
  box-shadow: 0 -4rpx 20rpx #eadbc4;
  z-index: 5;
}

.foot button {
  flex: 1;
  width: auto;
}

.foot .primary {
  flex: 1.6;
}
</style>
