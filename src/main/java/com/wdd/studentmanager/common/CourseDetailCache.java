package com.wdd.studentmanager.common;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.cache.Cache;
import org.springframework.cache.CacheManager;
import org.springframework.stereotype.Component;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;

/**
 * 课程详情缓存失效器。
 *
 * <p>课程详情中的 {@code selectedNum} 会被成绩录入/修改/删除、学生删除等跨模块写操作刷新，
 * 教师 {@code force} 删除还会直接删除课程，因此课程详情缓存的失效统一收口到这里。</p>
 *
 * <p>失效策略：先立即驱逐一次（保证同事务内后续读与测试可见），
 * 若当前处于事务中则注册 afterCommit 再驱逐一次，
 * 避免并发读在事务提交前把旧值重新写回缓存。缓存异常只记告警，保持 Redis 故障降级语义。</p>
 */
@Component
public class CourseDetailCache {

    public static final String CACHE_NAME = "courseDetail";

    private static final Logger log = LoggerFactory.getLogger(CourseDetailCache.class);

    private final CacheManager cacheManager;

    public CourseDetailCache(CacheManager cacheManager) {
        this.cacheManager = cacheManager;
    }

    /**
     * 失效单门课程的详情缓存。
     */
    public void evict(Integer id) {
        if (id == null) {
            return;
        }
        evictNow(id);
        registerAfterCommit(() -> evictNow(id));
    }

    /**
     * 清空全部课程详情缓存（全量刷新已选人数或批量删除课程后使用）。
     */
    public void evictAll() {
        clearNow();
        registerAfterCommit(this::clearNow);
    }

    private void evictNow(Integer id) {
        try {
            Cache cache = cacheManager.getCache(CACHE_NAME);
            if (cache != null) {
                cache.evict(id);
            }
        } catch (RuntimeException ex) {
            log.warn("[缓存降级] 清理课程详情缓存失败 id={} cause={}", id, ex.getMessage());
        }
    }

    private void clearNow() {
        try {
            Cache cache = cacheManager.getCache(CACHE_NAME);
            if (cache != null) {
                cache.clear();
            }
        } catch (RuntimeException ex) {
            log.warn("[缓存降级] 清空课程详情缓存失败 cause={}", ex.getMessage());
        }
    }

    private void registerAfterCommit(Runnable action) {
        if (TransactionSynchronizationManager.isSynchronizationActive()) {
            TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
                @Override
                public void afterCommit() {
                    action.run();
                }
            });
        }
    }
}
