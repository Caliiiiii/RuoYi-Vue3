<template>
  <div class="app-container">
    <!-- 搜索表单 start -->
    <!--:model 是用来做双向绑定的，将前端录入的搜索条件，封装给响应式对象queryParams-->
    <!-- v-show 用于控制搜索栏显示还是隐藏，true为显示-->
    <el-form :model="queryParams" ref="queryRef" :inline="true" v-show="showSearch" label-width="68px">
      <el-form-item label="课程编码" prop="code">
        <!-- v-model：课程编码的双向绑定，用户输入的值就会绑定到queryParams.code -->
        <!-- placeholder 灰色的文本占位符信息-->
        <!--clearable 清理用户输入的文本内容，恢复到占位符的提示信息-->
        <!--@keyup.enter 键盘的回车事件，键盘回车后可调用handleQuery方法完成搜索，等同点击搜索按钮-->
        <el-input
          v-model="queryParams.code"
          placeholder="请输入课程编码"
          clearable
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="课程学科" prop="subject">
        <el-select v-model="queryParams.subject" placeholder="请选择课程学科" clearable>
          <!-- v-for 用来遍历课程学科的字典数据列表 -->
          <!-- key是唯一标识，渲染用的 -->
          <!-- :key 是一个特殊属性，用于识别每个节点的身份，追踪列表变化时节点的变化。 -->
          <!-- label 下拉框的展示信息 -->
          <!-- value 用户选择完后提交的就是value属性 -->
          <el-option
            v-for="dict in course_subject"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="课程名称" prop="name">
        <el-input
          v-model="queryParams.name"
          placeholder="请输入课程名称"
          clearable
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="价格" prop="price">
        <el-input
          v-model="queryParams.price"
          placeholder="请输入价格"
          clearable
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="适用人群" prop="applicablePerson">
        <el-select v-model="queryParams.applicablePerson" placeholder="请选择适用人群" clearable>
          <el-option
            v-for="dict in applicable_people"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="课程介绍" prop="info">
        <el-input
          v-model="queryParams.info"
          placeholder="请输入课程介绍"
          clearable
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="Search" @click="handleQuery">搜索</el-button>
        <el-button icon="Refresh" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>
    <!-- 搜索表单 end -->

    <!-- 按钮区域 start -->
    <el-row :gutter="10" class="mb8">
      <!-- v-hasPermi 是自定义属性，会用到之前的RBAC权限控制模型 -->
      <!-- :disabled 控制该按钮是否可用 -->
      <el-col :span="1.5">
        <el-button
          type="primary"
          plain
          icon="Plus"
          @click="handleAdd"
          v-hasPermi="['course:course:add']"
        >新增</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="success"
          plain
          icon="Edit"
          :disabled="single"
          @click="handleUpdate"
          v-hasPermi="['course:course:edit']"
        >修改</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="danger"
          plain
          icon="Delete"
          :disabled="multiple"
          @click="handleDelete"
          v-hasPermi="['course:course:remove']"
        >删除</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="warning"
          plain
          icon="Download"
          @click="handleExport"
          v-hasPermi="['course:course:export']"
        >导出</el-button>
      </el-col>
      <!-- 自定义组件，控制两个按钮， 通过修改对应属性做到的 -->
      <right-toolbar v-model:showSearch="showSearch" @queryTable="getList"></right-toolbar>
    </el-row>
    <!-- 按钮区域 end -->

    <!-- 数据展示表格 start -->
    <!-- v-loading 控制表格的加载状态，例如网络很慢，数据迟迟没返回，前端可给用户提供友好的提示 -->
    <!-- :data 是绑定属性，用于指定表格的数据源， -->
    <!-- @selection-change 监听选中行的变化，当用户勾选一个复选框，会事件监听，触发handleSelectionChange方法处理后续的业务逻辑 -->
    <el-table v-loading="loading" :data="courseList" @selection-change="handleSelectionChange">
      <!-- 第一个列是表格的复选框，通过type属性设置为selection来进行指定的 -->
      <el-table-column type="selection" width="55" align="center" />
      <!-- label属性指定列的标题，prop指定该列要展示的具体内容 -->
      <el-table-column label="课程id" align="center" prop="id" />
      <el-table-column label="课程编码" align="center" prop="code" />
      <!-- 数据库存放的是数据字典的值，这边是展示数据字典的标签，通过模板插槽做到 template -->
      <el-table-column label="课程学科" align="center" prop="subject">
        <!-- 通过scope可以获取整个表格的数据， scope.row.subject 可以取出当前行，拿到字典值，例如是0
        然后把字典纸交给dict-tag组件，该组件拿字典值去匹配字典数据列表course_subject，找到字典值对应的字典标签，显示给前端页面 -->
        <template #default="scope">
          <dict-tag :options="course_subject" :value="scope.row.subject"/>
        </template>
      </el-table-column>
      <el-table-column label="课程名称" align="center" prop="name" />
      <el-table-column label="价格" align="center" prop="price" />
      <el-table-column label="适用人群" align="center" prop="applicablePerson">
        <template #default="scope">
          <dict-tag :options="applicable_people" :value="scope.row.applicablePerson"/>
        </template>
      </el-table-column>
      <el-table-column label="课程介绍" align="center" prop="info" />
      <!-- 操作这边也使用了模板插槽，定义了两个按钮， -->
      <!-- 按钮前三个属性定义了css样式和按钮的图标 ink type icon -->
      <el-table-column label="操作" align="center" class-name="small-padding fixed-width">
        <template #default="scope">
          <el-button link type="primary" icon="Edit" @click="handleUpdate(scope.row)" v-hasPermi="['course:course:edit']">修改</el-button>
          <el-button link type="primary" icon="Delete" @click="handleDelete(scope.row)" v-hasPermi="['course:course:remove']">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
    <!-- 数据展示表格 end -->

    <!-- 分页区域 start -->
    <!-- v-show 是做判断的，如果返回的数据大于0，分页栏就会显示，否则隐藏 -->
    <!-- :total 展示总条数，从后端查询返回 -->
    <!-- v-model:page 展示分页页码，并对当前页高亮 -->
    <!-- v-model:limit 限制一页显示的条数，默认10条 -->
    <!-- @pagination 分页时间，当用户进行分页操作时，例如一页显示10条，20条，或者从第一页去第二页，会调用getList完成新数据的查询 -->
    <pagination
      v-show="total>0"
      :total="total"
      v-model:page="queryParams.pageNum"
      v-model:limit="queryParams.pageSize"
      @pagination="getList"
    />
    <!-- 分页区域 end -->

    <!-- 添加或修改课程管理对话框 -->
    <!-- el-dialog 该标签默认在页面是隐藏的，当用户点击新增按钮，通过双向绑定，将open的属性改为true，对话框就会弹出
    append-to-body 会默认将对话框元素添加到body 标签，就可以在页面进行弹框展示了
    :title 对话框的标题部分是动态绑定的，因为新增和修改是同一个对话框，不能写死，-->
    <el-dialog :title="title" v-model="open" width="500px" append-to-body>
      <!-- 对话框内部是表单元素 
        el-form ，:model 双向绑定用户输入的这些数据，课程编码，课程学科都会封装给form表单对象
        :rules 表单规则/校验规则，例如加红色星号* 表示必填，提交时会进行表单规则的校验-->
      <el-form ref="courseRef" :model="form" :rules="rules" label-width="80px">
        <!-- v-model="form.code" 完成code的绑定 -->
        <el-form-item label="课程编码" prop="code">
          <el-input v-model="form.code" placeholder="请输入课程编码" />
        </el-form-item>
        <el-form-item label="课程学科" prop="subject">
          <el-select v-model="form.subject" placeholder="请选择课程学科">
            <el-option
              v-for="dict in course_subject"
              :key="dict.value"
              :label="dict.label"
              :value="dict.value"
            ></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="课程名称" prop="name">
          <el-input v-model="form.name" placeholder="请输入课程名称" />
        </el-form-item>
        <el-form-item label="价格" prop="price">
          <el-input v-model="form.price" placeholder="请输入价格" />
        </el-form-item>
        <el-form-item label="适用人群" prop="applicablePerson">
          <el-select v-model="form.applicablePerson" placeholder="请选择适用人群">
            <el-option
              v-for="dict in applicable_people"
              :key="dict.value"
              :label="dict.label"
              :value="dict.value"
            ></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="课程介绍" prop="info">
          <el-input v-model="form.info" placeholder="请输入课程介绍" />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="submitForm">确 定</el-button>
          <el-button @click="cancel">取 消</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup name="Course">
// 引入后端api 接口
import { listCourse, getCourse, delCourse, addCourse, updateCourse } from "@/api/course/course"
// 获取当前实例代理对象，用于访问组件数据、方法
const { proxy } = getCurrentInstance()
// 获取课程学科的数据字典，例如调用字典
const { applicable_people, course_subject } = proxy.useDict('applicable_people', 'course_subject')
// 通过ref定义的一些简单类型的响应式对象
// 列表数据
const courseList = ref([])
// 是否显示弹框
const open = ref(false)
// 是否显示加载状态
const loading = ref(true)
// 是否显示搜索栏
const showSearch = ref(true)
// 复选框，被选中id的数组
const ids = ref([])
// 复选框，是否单选，用于高亮修改、删除按钮
const single = ref(true)
// 复选框，是否多选，仅高亮删除按钮
const multiple = ref(true)
// 总（记录）条数，默认为0
const total = ref(0)
// 用于区分新增、修改对话框标题
const title = ref("")
// 定义reactive 响应式对象
const data = reactive({
  // 新增或修改表单数据
  form: {},
  // 搜索条件参数
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    code: null,
    subject: null,
    name: null,
    price: null,
    applicablePerson: null,
    info: null,
  },
  // 表单校验规则
  rules: {
  }
})
// 将data对象的三个属性，转换为ref响应式对象
const { queryParams, form, rules } = toRefs(data)

/** 查询课程管理列表 */
function getList() {
  loading.value = true//表格的加载状态为true，可以显示，增加用户体验
  // 调用listCourse方法，将前端录入的参数作为条件传过去，后台返回的结果会封装给response对象
  // 因为响应式对象 所以前端表格可以直接展示
  listCourse(queryParams.value).then(response => {
    courseList.value = response.rows
    total.value = response.total
    loading.value = false
  })
}

// 取消按钮
// 新增和修改对话框的取消按钮
function cancel() {
  open.value = false
  reset()
}

// 表单重置
function reset() {
  //先将双向绑定的form对象里面的内容全部清空
  form.value = {
    id: null,
    code: null,
    subject: null,
    name: null,
    price: null,
    applicablePerson: null,
    info: null,
    createTime: null,
    updateTime: null
  }
  //再将表单显示的内容也重置
  proxy.resetForm("courseRef")// 
}

/** 搜索按钮操作 */
function handleQuery() {
  // 先把当前页置为第一页
  queryParams.value.pageNum = 1
  getList()
}

/** 重置按钮操作 */
function resetQuery() {
  // 将搜索框的表单数据全部清空
  proxy.resetForm("queryRef")
  // 然后再去查询，完成无条件查询
  handleQuery()
}

// 多选框选中数据
// 将选中的复选框对象传进来
function handleSelectionChange(selection) {
  // 拿到对象后调用map方法进行遍历，取每一个复选框的id，封装给ids的响应式数组对象
  ids.value = selection.map(item => item.id)
  // 剩下的两个属性用来控制修改和删除按钮，是否高亮可用
  single.value = selection.length != 1
  multiple.value = !selection.length
}

/** 新增按钮操作 */
function handleAdd() {
  reset()// 将原有表单数据全部清空
  open.value = true//打开对话框
  title.value = "添加课程管理"// 修改标题
}

/** 修改按钮操作 */
// 接收当前的行对象 row
function handleUpdate(row) {
  reset()
  const _id = row.id || ids.value// 取出当前行的id或者选其中一个的id
  getCourse(_id).then(response => {
    form.value = response.data
    open.value = true
    title.value = "修改课程管理"
  })
}

/** 提交按钮 */
// 对应新增和修改对话框的确定按钮
function submitForm() {
  // 正则校验
  proxy.$refs["courseRef"].validate(valid => {
    if (valid) {
      // id不为空说明是修改操作
      if (form.value.id != null) {
        updateCourse(form.value).then(response => {
          proxy.$modal.msgSuccess("修改成功")
          open.value = false
          getList()
        })
      } else {
        addCourse(form.value).then(response => {
          proxy.$modal.msgSuccess("新增成功")
          open.value = false
          getList()
        })
      }
    }
  })
}

/** 删除按钮操作 */
function handleDelete(row) {
  const _ids = row.id || ids.value// 支持单个和批量删除，所以_ids 可能是单个id也可能是一个数组
  // 防止用户误操作，提供确认框
  proxy.$modal.confirm('是否确认删除课程管理编号为"' + _ids + '"的数据项？').then(function() {
    return delCourse(_ids)
  }).then(() => {
    getList()// 删除成功后，再进行一次查询
    proxy.$modal.msgSuccess("删除成功")// 给页面删除成功的信息
  }).catch(() => {})
}

/** 导出按钮操作 */
function handleExport() {
  proxy.download('course/course/export', {
    ...queryParams.value
  }, `course_${new Date().getTime()}.xlsx`)
}
// 页面加载时执行-查询课程管理列表
getList()
</script>
