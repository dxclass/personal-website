<template>
  <div class="admin-page">
    <div class="page-header">
      <div class="header-left">
        <span class="material-symbols-outlined">sports_esports</span>
        <h1>游戏管理</h1>
      </div>
      <button class="btn-primary" @click="showUploadDialog = true">
        <span class="material-symbols-outlined">add</span>
        上传游戏
      </button>
    </div>

    <div class="table-card">
      <table class="data-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>封面</th>
            <th>标题</th>
            <th>分类</th>
            <th>游玩</th>
            <th>点赞</th>
            <th>操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="g in games" :key="g.id">
            <td class="col-id">{{ g.id }}</td>
            <td class="col-cover">
              <img v-if="g.coverUrl" :src="g.coverUrl" />
              <div v-else class="cover-empty"><span class="material-symbols-outlined">image</span></div>
            </td>
            <td class="col-title">{{ g.title }}</td>
            <td><span class="tag">{{ g.category || '--' }}</span></td>
            <td>{{ g.playCount || 0 }}</td>
            <td>{{ g.likeCount || 0 }}</td>
            <td class="col-actions">
              <button class="btn-sm btn-edit" @click="editGame(g)">编辑</button>
              <button class="btn-sm btn-danger" @click="deleteGame(g.id)">删除</button>
            </td>
          </tr>
        </tbody>
      </table>
      <div v-if="games.length === 0" class="table-empty">
        <span class="material-symbols-outlined">sports_esports</span>
        <p>暂无游戏数据</p>
      </div>
    </div>

    <!-- Upload Dialog -->
    <el-dialog v-model="showUploadDialog" title="上传新游戏" width="520px">
      <div class="dialog-form">
        <div class="form-group">
          <label>游戏标题</label>
          <input v-model="uploadForm.title" class="form-input" placeholder="请输入游戏标题" />
        </div>
        <div class="form-group">
          <label>游戏描述</label>
          <textarea v-model="uploadForm.description" class="form-textarea" rows="3" placeholder="请输入游戏描述"></textarea>
        </div>
        <div class="form-group">
          <label>分类</label>
          <select v-model="uploadForm.category" class="form-select">
            <option value="休闲">休闲</option>
            <option value="动作">动作</option>
            <option value="益智">益智</option>
            <option value="策略">策略</option>
          </select>
        </div>
        <div class="form-group">
          <label>游戏ZIP包</label>
          <el-upload :auto-upload="false" :limit="1" accept=".zip" @change="f => uploadForm.zipFile = f.raw">
            <button class="btn-upload"><span class="material-symbols-outlined">upload_file</span>选择ZIP文件</button>
          </el-upload>
        </div>
        <div class="form-group">
          <label>封面图片</label>
          <el-upload :auto-upload="false" :limit="1" accept="image/*" @change="f => uploadForm.coverImage = f.raw">
            <button class="btn-upload"><span class="material-symbols-outlined">image</span>选择图片</button>
          </el-upload>
        </div>
      </div>
      <template #footer>
        <button class="btn-cancel" @click="showUploadDialog = false">取消</button>
        <button class="btn-primary" @click="uploadGame">上传</button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { gamesApi } from '../../api'

const games = ref([])
const showUploadDialog = ref(false)
const uploadForm = ref({ title: '', description: '', category: '休闲', zipFile: null, coverImage: null })

const fetchGames = async () => { games.value = await gamesApi.getAll() }

const uploadGame = async () => {
  if (!uploadForm.value.title) { ElMessage.warning('请输入标题'); return }
  const fd = new FormData()
  fd.append('title', uploadForm.value.title)
  fd.append('description', uploadForm.value.description)
  fd.append('category', uploadForm.value.category)
  fd.append('zipFile', uploadForm.value.zipFile)
  fd.append('coverImage', uploadForm.value.coverImage)
  await gamesApi.upload(fd)
  ElMessage.success('上传成功')
  showUploadDialog.value = false
  uploadForm.value = { title: '', description: '', category: '休闲', zipFile: null, coverImage: null }
  fetchGames()
}

const editGame = async (row) => {
  const { value } = await ElMessageBox.prompt('新标题', '编辑游戏', { inputValue: row.title })
  if (value) { await gamesApi.update(row.id, { title: value }); ElMessage.success('已更新'); fetchGames() }
}

const deleteGame = async (id) => {
  await ElMessageBox.confirm('确定删除该游戏？此操作不可恢复。', '删除确认', { type: 'warning' })
  await gamesApi.delete(id)
  ElMessage.success('已删除')
  fetchGames()
}

onMounted(fetchGames)
</script>

<style scoped>
.admin-page {
  max-width: 1200px;
}
.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 24px;
}
.header-left {
  display: flex;
  align-items: center;
  gap: 10px;
}
.header-left .material-symbols-outlined {
  font-size: 24px;
  color: var(--primary);
}
.header-left h1 {
  font-size: 20px;
  font-weight: 600;
  color: #1a1a1e;
}
.btn-primary {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 16px;
  background: var(--primary);
  color: #fff;
  border: none;
  border-radius: 8px;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
}
.btn-primary:hover { background: var(--primary-container); }
.btn-primary .material-symbols-outlined { font-size: 18px; }

/* Table */
.table-card {
  background: #fff;
  border-radius: 12px;
  border: 1px solid #e5e7eb;
  box-shadow: 0 1px 3px rgba(0,0,0,0.04);
  overflow: hidden;
}
.data-table {
  width: 100%;
  border-collapse: collapse;
}
.data-table th {
  padding: 12px 16px;
  text-align: left;
  font-size: 12px;
  font-weight: 600;
  color: #9a9aa4;
  text-transform: uppercase;
  letter-spacing: 0.03em;
  background: #f9fafb;
  border-bottom: 1px solid #e5e7eb;
}
.data-table td {
  padding: 14px 16px;
  font-size: 14px;
  color: #1a1a1e;
  border-bottom: 1px solid #f3f4f6;
}
.data-table tr:hover td { background: #f9fafb; }
.col-id { width: 60px; color: #9a9aa4; }
.col-cover { width: 60px; }
.col-cover img { width: 40px; height: 40px; border-radius: 8px; object-fit: cover; }
.cover-empty {
  width: 40px; height: 40px; border-radius: 8px; background: #f3f4f6;
  display: flex; align-items: center; justify-content: center;
}
.cover-empty .material-symbols-outlined { font-size: 18px; color: #d1d5db; }
.col-title { font-weight: 500; }
.tag {
  display: inline-block; padding: 2px 8px; background: #eff6ff; color: #2563eb;
  border-radius: 4px; font-size: 12px; font-weight: 500;
}
.col-actions { width: 120px; }
.btn-sm {
  padding: 4px 12px; border-radius: 6px; font-size: 12px; font-weight: 500;
  cursor: pointer; border: 1px solid #e5e7eb; background: #fff; color: #5c5c66;
  transition: all 0.2s ease; margin-right: 6px;
}
.btn-sm:hover { border-color: #d1d5db; }
.btn-edit:hover { border-color: var(--primary); color: var(--primary); }
.btn-danger:hover { border-color: #ef4444; color: #ef4444; background: #fef2f2; }
.table-empty {
  padding: 48px; text-align: center; color: #9a9aa4;
}
.table-empty .material-symbols-outlined { font-size: 40px; color: #d1d5db; display: block; margin-bottom: 8px; }

/* Dialog */
.dialog-form { display: flex; flex-direction: column; gap: 16px; }
.form-group label { display: block; font-size: 12px; font-weight: 500; color: #5c5c66; margin-bottom: 6px; }
.form-input, .form-select, .form-textarea {
  width: 100%; padding: 8px 12px; background: #f9fafb; border: 1px solid #e5e7eb;
  border-radius: 8px; font-size: 14px; color: #1a1a1e; outline: none; transition: all 0.2s ease;
}
.form-input:focus, .form-select:focus, .form-textarea:focus { border-color: var(--primary); box-shadow: 0 0 0 2px rgba(37,99,235,0.1); }
.form-textarea { resize: vertical; font-family: inherit; }
.btn-upload {
  display: flex; align-items: center; gap: 6px; padding: 8px 16px;
  border: 1px dashed #d1d5db; border-radius: 8px; background: #f9fafb;
  color: #5c5c66; font-size: 13px; cursor: pointer; transition: all 0.2s ease;
}
.btn-upload:hover { border-color: var(--primary); color: var(--primary); }
.btn-upload .material-symbols-outlined { font-size: 18px; }
.btn-cancel {
  padding: 8px 20px; border: 1px solid #e5e7eb; border-radius: 8px;
  background: #fff; color: #5c5c66; font-size: 13px; cursor: pointer; margin-right: 8px;
}
.btn-cancel:hover { border-color: #d1d5db; }
</style>
