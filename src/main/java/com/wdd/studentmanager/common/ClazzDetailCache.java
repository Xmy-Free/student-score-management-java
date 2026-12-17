package com.wdd.studentmanager.common;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.cache.Cache;
import org.springframework.cache.CacheManager;
import org.springframework.stereotype.Component;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;

/**
 * 班级详情缓存失效器。
 *
 * <p>班级详情中的 {@code studentCount}、班主任信息会被学生增删改、班主任调整等跨模块写操作影响，
 * 因此班级详情的缓存失效统一收口到这里。</p>
 *
 * <p>失效策略：先立即驱逐一次（保证同事务内后续读与测试可见），
 * 若当前处于事务中则注册 afterCommit 再驱逐一次，
 * 避免并发读在事务提交前把旧值重新写回缓存。缓存异常只记告警，保持 Redis 故障降级语义。</p>
 */
@Component
public class ClazzDetailCache {

    public static final String CACHE_NAME = "clazzDetail";

    private static final Logger log = LoggerFactory.getLogger(ClazzDetailCache.class);

    private final CacheManager cacheManager;

    public ClazzDetailCache(CacheManager cacheManager) {
        this.cacheManager = cacheManager;
    }

    /**
     * 失效单个班级的详情缓存。
     */
    public void evict(Integer id) {
        if (id == null) {
            return;
        }
        evictNow(id);
        registerAfterCommit(() -> evictNow(id));
    }

    /**
     * 清空全部班级详情缓存（批量调整学生班级归属后使用）。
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
            log.warn("[缓存降级] 清理班级详情缓存失败 id={} cause={}", id, ex.getMessage());
        }
    }

    private void clearNow() {
        try {
            Cache cache = cacheManager.getCache(CACHE_NAME);
            if (cache != null) {
                cache.clear();
            }
        } catch (RuntimeException ex) {
            log.warn("[缓存降级] 清空班级详情缓存失败 cause={}", ex.getMessage());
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
